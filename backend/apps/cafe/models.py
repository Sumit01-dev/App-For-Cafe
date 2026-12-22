import uuid
from django.db import models


class CafeSettings(models.Model):
    name = models.CharField(max_length=120, default='CafeOS')
    tagline = models.CharField(max_length=255, default='Artisanal Coffee & Kitchen')
    address = models.TextField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    currency_symbol = models.CharField(max_length=10, default='₹')
    tax_rate = models.DecimalField(max_digits=5, decimal_places=2, default=5.00)
    is_open = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'Cafe Settings'

    def __str__(self):
        return self.name


class CafeTable(models.Model):
    table_number = models.CharField(max_length=20, unique=True)
    capacity = models.PositiveSmallIntegerField(default=4)
    qr_token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['table_number']

    def __str__(self):
        return f"Table {self.table_number}"
