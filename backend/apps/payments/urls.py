from django.urls import path
from .views import CreateRazorpayOrderView, RecordPOSPaymentView, VerifyRazorpayPaymentView

urlpatterns = [
    path('razorpay/create/', CreateRazorpayOrderView.as_view(), name='razorpay-create'),
    path('razorpay/verify/', VerifyRazorpayPaymentView.as_view(), name='razorpay-verify'),
    path('pos/record/', RecordPOSPaymentView.as_view(), name='pos-record'),
]
