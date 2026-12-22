import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, CreditCard, ChefHat, Bell, PackageCheck, Sparkles } from 'lucide-react';
import { api } from '@/api/client';
import { Order, OrderStatus } from '@/types';

const STEPS: { key: OrderStatus; label: string; desc: string; icon: any }[] = [
  { key: 'PENDING', label: 'Order Placed', desc: 'Waiting for cafe confirmation', icon: Clock },
  { key: 'CONFIRMED', label: 'Accepted', desc: 'Order sent to the kitchen', icon: CheckCircle2 },
  { key: 'PREPARING', label: 'Preparing', desc: 'Chef is crafting your order', icon: ChefHat },
  { key: 'READY', label: 'Ready', desc: 'Freshly prepared & ready', icon: Bell },
  { key: 'COMPLETED', label: 'Completed', desc: 'Enjoy your meal!', icon: PackageCheck },
];

export function OrdersPage() {
  const queryClient = useQueryClient();
  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ['my-orders'],
    queryFn: async () => (await api.get('/orders/')).data,
    refetchInterval: 4000,
  });

  const handlePayNow = async (orderId: number) => {
    const { data } = await api.post('/payments/razorpay/create/', { order_id: orderId });
    await api.post('/payments/razorpay/verify/', {
      razorpay_order_id: data.razorpay_order_id,
      razorpay_payment_id: `pay_demo_${Date.now()}`,
      razorpay_signature: '',
    });
    queryClient.invalidateQueries({ queryKey: ['my-orders'] });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F7EFE5]">Live Order Tracking</h1>
          <p className="mt-1 text-sm text-[#A89888]">Real-time updates from the kitchen every 4 seconds</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Sparkles className="h-3.5 w-3.5" /> Live Sync
        </span>
      </div>

      {isLoading ? (
        <div className="mt-6 space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-48 animate-pulse rounded-3xl bg-[#E8DFD5]/50" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-[#E8DFD5] bg-white p-12 text-center text-[#6B5E52]">
          No orders yet. Explore the menu to place your first order!
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {orders.map((order) => {
            const stepIdx = STEPS.findIndex((s) => s.key === order.status);
            return (
              <div key={order.id} className="rounded-3xl border border-[#E8DFD5] bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DFD5] pb-4">
                  <div>
                    <span className="text-lg font-bold text-[#1C140D]">{order.order_number}</span>
                    <span className="ml-2 rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-medium text-[#6B5E52]">
                      {order.order_type.replace('_', ' ')}
                      {order.table_number ? ` • Table ${order.table_number}` : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {order.is_paid ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                      </span>
                    ) : (
                      <button
                        onClick={() => handlePayNow(order.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                      >
                        <CreditCard className="h-3.5 w-3.5" /> Pay ₹{order.total_amount}
                      </button>
                    )}
                  </div>
                </div>

                {/* Vertical Step-by-Step Live Tracker */}
                {order.status !== 'CANCELLED' ? (
                  <div className="mt-5 space-y-3">
                    {STEPS.map((s, idx) => {
                      const Icon = s.icon;
                      const isDone = idx <= stepIdx;
                      const isCurrent = idx === stepIdx && order.status !== 'COMPLETED';
                      return (
                        <div key={s.key} className="flex items-start gap-3">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                              isDone
                                ? 'border-amber-600 bg-amber-600 text-white'
                                : 'border-[#E8DFD5] bg-[#FAF7F2] text-[#6B5E52]'
                            } ${isCurrent ? 'ring-4 ring-amber-200 animate-pulse' : ''}`}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <p className={`text-sm font-semibold ${isDone ? 'text-[#1C140D]' : 'text-[#6B5E52]'}`}>
                              {s.label}
                            </p>
                            <p className="text-xs text-[#6B5E52]">{s.desc}</p>
                          </div>
                          {isDone && (
                            <span className="text-[11px] font-semibold text-emerald-700">
                              {isCurrent ? 'In Progress' : 'Done'}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl bg-red-50 p-3 text-xs font-semibold text-red-700">
                    Order Cancelled
                  </div>
                )}

                <div className="mt-5 space-y-1.5 border-t border-[#E8DFD5] pt-4 text-sm">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-[#6B5E52]">
                      <span>
                        {item.quantity}x {item.product_name} {item.variant_name && `(${item.variant_name})`}
                      </span>
                      <span className="font-medium text-[#1C140D]">₹{item.line_total}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E8DFD5] pt-3 text-sm font-bold text-[#1C140D]">
                  <span className="flex items-center gap-1 text-xs font-normal text-[#6B5E52]">
                    <Clock className="h-3.5 w-3.5" /> {new Date(order.created_at).toLocaleString()}
                  </span>
                  <span>Total: ₹{order.total_amount}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
