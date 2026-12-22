from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import CafeSettingsView, CafeTableViewSet

router = DefaultRouter()
router.register('tables', CafeTableViewSet, basename='table')

urlpatterns = [
    path('settings/', CafeSettingsView.as_view(), name='cafe-settings'),
    path('', include(router.urls)),
]
