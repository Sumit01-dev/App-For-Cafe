from rest_framework import serializers
from .models import CafeSettings, CafeTable


class CafeSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = CafeSettings
        fields = ('id', 'name', 'tagline', 'address', 'phone', 'email', 'currency_symbol', 'tax_rate', 'is_open', 'updated_at')


class CafeTableSerializer(serializers.ModelSerializer):
    class Meta:
        model = CafeTable
        fields = ('id', 'table_number', 'capacity', 'qr_token', 'is_active', 'created_at')
        read_only_fields = ('id', 'qr_token', 'created_at')
