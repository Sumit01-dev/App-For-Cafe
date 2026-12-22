import os
import razorpay
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.orders.models import Order
from core.permissions import IsCashier
from .models import Payment


def get_razorpay_client():
    key_id = os.getenv('RAZORPAY_KEY_ID', '')
    key_secret = os.getenv('RAZORPAY_KEY_SECRET', '')
    if not key_id or not key_secret:
        return None
    return razorpay.Client(auth=(key_id, key_secret))


class CreateRazorpayOrderView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        order = get_object_or_404(Order, id=request.data.get('order_id'))
        amount_paise = int(order.total_amount * 100)
        client = get_razorpay_client()
        if client:
            rzp_order = client.order.create({
                'amount': amount_paise,
                'currency': 'INR',
                'receipt': order.order_number,
            })
            rzp_order_id = rzp_order['id']
        else:
            rzp_order_id = f"rzp_test_{order.order_number}"

        payment = Payment.objects.create(
            order=order,
            method=Payment.Method.RAZORPAY,
            amount=order.total_amount,
            razorpay_order_id=rzp_order_id,
        )
        return Response({
            'payment_id': payment.id,
            'razorpay_order_id': rzp_order_id,
            'amount': amount_paise,
            'currency': 'INR',
            'key_id': os.getenv('RAZORPAY_KEY_ID', ''),
        })


class VerifyRazorpayPaymentView(APIView):
    permission_classes = [permissions.AllowAny]

    @transaction.atomic
    def post(self, request):
        rzp_order_id = request.data.get('razorpay_order_id')
        rzp_payment_id = request.data.get('razorpay_payment_id', '')
        rzp_signature = request.data.get('razorpay_signature', '')

        payment = get_object_or_404(Payment, razorpay_order_id=rzp_order_id)
        client = get_razorpay_client()
        if client and rzp_signature:
            client.utility.verify_payment_signature({
                'razorpay_order_id': rzp_order_id,
                'razorpay_payment_id': rzp_payment_id,
                'razorpay_signature': rzp_signature,
            })

        payment.razorpay_payment_id = rzp_payment_id
        payment.razorpay_signature = rzp_signature
        payment.status = Payment.Status.PAID
        payment.save()

        order = payment.order
        order.is_paid = True
        if order.status == Order.Status.PENDING:
            order.status = Order.Status.CONFIRMED
        order.save(update_fields=['is_paid', 'status', 'updated_at'])

        return Response({'status': 'paid', 'order_number': order.order_number})


class RecordPOSPaymentView(APIView):
    permission_classes = [IsCashier]

    @transaction.atomic
    def post(self, request):
        order = get_object_or_404(Order, id=request.data.get('order_id'))
        method = request.data.get('method', Payment.Method.CASH)
        Payment.objects.create(
            order=order,
            method=method,
            status=Payment.Status.PAID,
            amount=order.total_amount,
        )
        order.is_paid = True
        if order.status == Order.Status.PENDING:
            order.status = Order.Status.CONFIRMED
        order.save(update_fields=['is_paid', 'status', 'updated_at'])
        return Response({'status': 'paid', 'order_number': order.order_number}, status=status.HTTP_200_OK)
