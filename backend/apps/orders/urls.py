from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import CouponViewSet, OrderViewSet

router = DefaultRouter()
router.register('coupons', CouponViewSet, basename='coupon')
router.register('', OrderViewSet, basename='order')

urlpatterns = [
    path('', include(router.urls)),
]
