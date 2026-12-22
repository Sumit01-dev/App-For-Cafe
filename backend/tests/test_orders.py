import uuid
import pytest
from decimal import Decimal
from apps.cafe.models import CafeSettings
from apps.menu.models import Category, Product
from apps.orders.models import Coupon, Order
from apps.orders.services import create_order_from_payload, transition_order_status


@pytest.mark.django_db
def test_order_creation_idempotency_and_lifecycle():
    CafeSettings.objects.create(tax_rate=Decimal('5.00'))
    cat = Category.objects.create(name='Coffee', slug='coffee')
    prod = Product.objects.create(category=cat, name='Latte', slug='latte', base_price=Decimal('200.00'))
    Coupon.objects.create(code='SAVE10', discount_type=Coupon.DiscountType.PERCENTAGE, discount_value=Decimal('10.00'))

    idem_key = uuid.uuid4()
    payload = {
        'idempotency_key': idem_key,
        'order_type': Order.OrderType.TAKEAWAY,
        'coupon_code': 'SAVE10',
        'items': [{'product_id': prod.id, 'quantity': 2}],
    }

    order1 = create_order_from_payload(user=None, data=payload)
    order2 = create_order_from_payload(user=None, data=payload)

    assert order1.id == order2.id
    assert order1.subtotal == Decimal('400.00')
    assert order1.discount_amount == Decimal('40.00')
    assert order1.tax_amount == Decimal('18.00')
    assert order1.total_amount == Decimal('378.00')

    transition_order_status(order1, Order.Status.CONFIRMED)
    transition_order_status(order1, Order.Status.PREPARING)
    transition_order_status(order1, Order.Status.READY)
    transition_order_status(order1, Order.Status.COMPLETED)
    assert order1.status == Order.Status.COMPLETED
