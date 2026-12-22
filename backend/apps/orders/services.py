import json
from decimal import Decimal
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from apps.cafe.models import CafeSettings, CafeTable
from apps.menu.models import Product, ProductAddon, ProductVariant
from .models import Coupon, Order, OrderItem

VALID_TRANSITIONS = {
    Order.Status.PENDING: {Order.Status.CONFIRMED, Order.Status.CANCELLED},
    Order.Status.CONFIRMED: {Order.Status.PREPARING, Order.Status.CANCELLED},
    Order.Status.PREPARING: {Order.Status.READY, Order.Status.CANCELLED},
    Order.Status.READY: {Order.Status.COMPLETED},
    Order.Status.COMPLETED: set(),
    Order.Status.CANCELLED: set(),
}


def validate_coupon(code, subtotal):
    if not code:
        return None, Decimal('0.00')
    try:
        coupon = Coupon.objects.get(code=code.strip().upper(), is_active=True)
    except Coupon.DoesNotExist:
        raise ValidationError({'coupon_code': 'Invalid or inactive coupon code.'})

    if coupon.valid_until and coupon.valid_until < timezone.now():
        raise ValidationError({'coupon_code': 'Coupon has expired.'})
    if coupon.usage_limit is not None and coupon.used_count >= coupon.usage_limit:
        raise ValidationError({'coupon_code': 'Coupon usage limit reached.'})
    if subtotal < coupon.min_order_amount:
        raise ValidationError({'coupon_code': f'Minimum order amount is {coupon.min_order_amount}.'})

    if coupon.discount_type == Coupon.DiscountType.PERCENTAGE:
        discount = (subtotal * coupon.discount_value) / Decimal('100.00')
        if coupon.max_discount_amount:
            discount = min(discount, coupon.max_discount_amount)
    else:
        discount = min(coupon.discount_value, subtotal)

    return coupon, discount.quantize(Decimal('0.01'))


@transaction.atomic
def create_order_from_payload(*, user, data):
    idempotency_key = data.get('idempotency_key')
    if idempotency_key:
        existing = Order.objects.filter(idempotency_key=idempotency_key).first()
        if existing:
            return existing

    items_data = data.get('items', [])
    if not items_data:
        raise ValidationError({'items': 'Order must contain at least one item.'})

    table = None
    table_token = data.get('table_token')
    if table_token:
        table = CafeTable.objects.filter(qr_token=table_token, is_active=True).first()
        if not table:
            raise ValidationError({'table_token': 'Invalid or inactive table QR.'})

    cafe_settings, _ = CafeSettings.objects.get_or_create(id=1)
    subtotal = Decimal('0.00')
    prepared_items = []

    for entry in items_data:
        product = Product.objects.filter(id=entry['product_id'], is_available=True).first()
        if not product:
            raise ValidationError({'items': f"Product {entry.get('product_id')} is unavailable."})

        qty = int(entry.get('quantity', 1))
        if qty < 1:
            raise ValidationError({'items': 'Quantity must be at least 1.'})

        unit_price = product.base_price
        variant_name = ''
        variant_id = entry.get('variant_id')
        if variant_id:
            variant = ProductVariant.objects.filter(id=variant_id, product=product, is_available=True).first()
            if not variant:
                raise ValidationError({'items': f"Variant {variant_id} is unavailable."})
            unit_price += variant.price_delta
            variant_name = variant.name

        addons_snapshot = []
        addon_ids = entry.get('addon_ids', [])
        if addon_ids:
            addons = ProductAddon.objects.filter(id__in=addon_ids, product=product, is_available=True)
            for addon in addons:
                unit_price += addon.price
                addons_snapshot.append({'id': addon.id, 'name': addon.name, 'price': str(addon.price)})

        line_total = (unit_price * qty).quantize(Decimal('0.01'))
        subtotal += line_total
        prepared_items.append({
            'product': product,
            'product_name': product.name,
            'variant_name': variant_name,
            'quantity': qty,
            'unit_price': unit_price,
            'addons_snapshot': json.dumps(addons_snapshot),
            'line_total': line_total,
        })

    coupon, discount_amount = validate_coupon(data.get('coupon_code'), subtotal)
    taxable = max(Decimal('0.00'), subtotal - discount_amount)
    tax_amount = ((taxable * cafe_settings.tax_rate) / Decimal('100.00')).quantize(Decimal('0.01'))
    total_amount = (taxable + tax_amount).quantize(Decimal('0.01'))

    order_kwargs = {
        'customer': user if (user and user.is_authenticated) else None,
        'table': table,
        'order_type': data.get('order_type', Order.OrderType.DINE_IN),
        'coupon': coupon,
        'subtotal': subtotal,
        'tax_amount': tax_amount,
        'discount_amount': discount_amount,
        'total_amount': total_amount,
        'delivery_address': data.get('delivery_address', ''),
        'special_instructions': data.get('special_instructions', ''),
    }
    if idempotency_key:
        order_kwargs['idempotency_key'] = idempotency_key

    order = Order.objects.create(**order_kwargs)
    OrderItem.objects.bulk_create([OrderItem(order=order, **item) for item in prepared_items])

    if coupon:
        coupon.used_count += 1
        coupon.save(update_fields=['used_count'])

    return order


@transaction.atomic
def transition_order_status(order, new_status):
    allowed = VALID_TRANSITIONS.get(order.status, set())
    if new_status not in allowed:
        raise ValidationError({'status': f"Cannot transition order from {order.status} to {new_status}."})
    order.status = new_status
    order.save(update_fields=['status', 'updated_at'])
    return order
