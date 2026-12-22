import io
import os
import qrcode
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from core.permissions import IsCafeOwnerOrManager
from .models import CafeSettings, CafeTable
from .serializers import CafeSettingsSerializer, CafeTableSerializer


class CafeSettingsView(generics.RetrieveUpdateAPIView):
    serializer_class = CafeSettingsSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [IsCafeOwnerOrManager()]

    def get_object(self):
        obj, _ = CafeSettings.objects.get_or_create(id=1)
        return obj


class CafeTableViewSet(viewsets.ModelViewSet):
    queryset = CafeTable.objects.all()
    serializer_class = CafeTableSerializer
    permission_classes = [IsCafeOwnerOrManager]

    @action(detail=True, methods=['get'], permission_classes=[IsCafeOwnerOrManager])
    def qr(self, request, pk=None):
        table = self.get_object()
        frontend_url = os.getenv('FRONTEND_URL', 'http://localhost:5173')
        qr_url = f"{frontend_url}/t/{table.qr_token}"
        img = qrcode.make(qr_url)
        buf = io.BytesIO()
        img.save(buf, format='PNG')
        buf.seek(0)
        return HttpResponse(buf.getvalue(), content_type='image/png')

    @action(detail=False, methods=['get'], url_path='resolve/(?P<qr_token>[^/.]+)', permission_classes=[permissions.AllowAny])
    def resolve(self, request, qr_token=None):
        table = get_object_or_404(CafeTable, qr_token=qr_token, is_active=True)
        return Response(CafeTableSerializer(table).data)
