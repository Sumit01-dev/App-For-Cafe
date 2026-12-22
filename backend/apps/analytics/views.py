from django.db.models import Count, Sum
from django.utils import timezone
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.orders.models import Order, OrderItem
from core.permissions import IsCafeOwnerOrManager


class DashboardAnalyticsView(APIView):
    permission_classes = [IsCafeOwnerOrManager]

    def get(self, request):
        today = timezone.localdate()
        orders_qs = Order.objects.exclude(status=Order.Status.CANCELLED)
        today_orders = orders_qs.filter(created_at__date=today)

        total_revenue = orders_qs.filter(is_paid=True).aggregate(total=Sum('total_amount'))['total'] or 0
        today_revenue = today_orders.filter(is_paid=True).aggregate(total=Sum('total_amount'))['total'] or 0

        status_counts = list(Order.objects.values('status').annotate(count=Count('id')))
        top_products = list(
            OrderItem.objects.values('product_name')
            .annotate(qty=Sum('quantity'), revenue=Sum('line_total'))
            .order_by('-qty')[:5]
        )

        return Response({
            'total_revenue': str(total_revenue),
            'today_revenue': str(today_revenue),
            'total_orders': orders_qs.count(),
            'today_orders': today_orders.count(),
            'status_counts': status_counts,
            'top_products': top_products,
        })
