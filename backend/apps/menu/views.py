from django.db.models import Avg
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, permissions, viewsets
from core.permissions import IsCafeOwnerOrManager
from .models import Category, Product, ProductAddon, ProductVariant, Review
from .serializers import (
    CategorySerializer,
    ProductAddonSerializer,
    ProductSerializer,
    ProductVariantSerializer,
    ReviewSerializer,
)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [IsCafeOwnerOrManager()]

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role in ('SUPER_ADMIN', 'CAFE_OWNER', 'MANAGER'):
            return Category.objects.all()
        return Category.objects.filter(is_active=True)


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'is_veg', 'is_featured', 'is_available']
    search_fields = ['name', 'description']
    ordering_fields = ['base_price', 'name', 'created_at']

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [IsCafeOwnerOrManager()]

    def get_queryset(self):
        qs = Product.objects.select_related('category').prefetch_related('variants', 'addons').annotate(
            avg_rating=Avg('reviews__rating')
        )
        if self.request.user.is_authenticated and self.request.user.role in ('SUPER_ADMIN', 'CAFE_OWNER', 'MANAGER'):
            return qs
        return qs.filter(is_available=True, category__is_active=True)


class ProductVariantViewSet(viewsets.ModelViewSet):
    queryset = ProductVariant.objects.all()
    serializer_class = ProductVariantSerializer
    permission_classes = [IsCafeOwnerOrManager]


class ProductAddonViewSet(viewsets.ModelViewSet):
    queryset = ProductAddon.objects.all()
    serializer_class = ProductAddonSerializer
    permission_classes = [IsCafeOwnerOrManager]


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['product']

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        return Review.objects.select_related('user', 'product').all()

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
