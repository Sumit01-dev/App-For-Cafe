from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from core.permissions import IsCafeOwnerOrManager, IsKitchenStaff, IsStaffMember
from .models import Coupon, Order
from .serializers import CouponSerializer, OrderCreateSerializer, OrderSerializer
from .services import create_order_from_payload, transition_order_status


class CouponViewSet(viewsets.ModelViewSet):
    queryset = Coupon.objects.all()
    serializer_class = CouponSerializer
    permission_classes = [IsCafeOwnerOrManager]


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        if self.action in ('update_status', 'kitchen_queue'):
            return [IsKitchenStaff()]
        if self.action in ('list', 'retrieve'):
            return [permissions.IsAuthenticated()]
        return [IsStaffMember()]

    def get_queryset(self):
        qs = Order.objects.select_related('table', 'customer').prefetch_related('items')
        user = self.request.user
        if user.is_superuser or user.role in ('SUPER_ADMIN', 'CAFE_OWNER', 'MANAGER', 'CASHIER', 'KITCHEN_STAFF'):
            return qs
        return qs.filter(customer=user)

    def create(self, request, *args, **kwargs):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = create_order_from_payload(user=request.user, data=serializer.validated_data)
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'], url_path='kitchen-queue')
    def kitchen_queue(self, request):
        active_statuses = [Order.Status.PENDING, Order.Status.CONFIRMED, Order.Status.PREPARING, Order.Status.READY]
        qs = Order.objects.filter(status__in=active_statuses).select_related('table').prefetch_related('items').order_by('created_at')
        return Response(OrderSerializer(qs, many=True).data)

    @action(detail=True, methods=['post'], url_path='status')
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        updated = transition_order_status(order, new_status)
        return Response(OrderSerializer(updated).data)
