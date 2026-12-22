import json
from rest_framework import serializers
from .models import Coupon, Order, OrderItem


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = (
            'id', 'code', 'discount_type', 'discount_value', 'min_order_amount',
            'max_discount_amount', 'is_active', 'valid_until', 'usage_limit', 'used_count',
        )


class OrderItemSerializer(serializers.ModelSerializer):
    addons = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = ('id', 'product', 'product_name', 'variant_name', 'quantity', 'unit_price', 'addons', 'line_total')

    def get_addons(self, obj):
        try:
            return json.loads(obj.addons_snapshot or '[]')
        except Exception:
            return []


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    table_number = serializers.CharField(source='table.table_number', read_only=True, default=None)

    class Meta:
        model = Order
        fields = (
            'id', 'order_number', 'idempotency_key', 'customer', 'table', 'table_number',
            'order_type', 'status', 'subtotal', 'tax_amount', 'discount_amount',
            'total_amount', 'delivery_address', 'special_instructions', 'is_paid',
            'items', 'created_at', 'updated_at',
        )


class OrderCreateItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    variant_id = serializers.IntegerField(required=False, allow_null=True)
    addon_ids = serializers.ListField(child=serializers.IntegerField(), required=False, default=list)
    quantity = serializers.IntegerField(min_value=1, default=1)


class OrderCreateSerializer(serializers.Serializer):
    idempotency_key = serializers.UUIDField(required=False)
    order_type = serializers.ChoiceField(choices=Order.OrderType.choices, default=Order.OrderType.DINE_IN)
    table_token = serializers.UUIDField(required=False, allow_null=True)
    coupon_code = serializers.CharField(required=False, allow_blank=True)
    delivery_address = serializers.CharField(required=False, allow_blank=True)
    special_instructions = serializers.CharField(required=False, allow_blank=True)
    items = OrderCreateItemSerializer(many=True)
