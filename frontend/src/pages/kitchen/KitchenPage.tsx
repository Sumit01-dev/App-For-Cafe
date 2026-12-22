import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChefHat, Clock, ArrowRight } from 'lucide-react';
import { api } from '@/api/client';
import { Order, OrderStatus } from '@/types';

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'COMPLETED',
};

export function KitchenPage() {
  const queryClient = useQueryClient();
  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ['kitchen-queue'],
    queryFn: async () => (await api.get('/orders/kitchen-queue/')).data,
    refetchInterval: 5000,
  });

  const transitionMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: OrderStatus }) =>
      api.post(`/orders/${id}/status/`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['kitchen-queue'] }),
  });

  return (
    <div className="min-h-[calc(100vh-65px)] bg-zinc-900 px-4 py-8 text-zinc-100 sm:px-6">
      <div className="mx-auto max-w-7xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950">
            <ChefHat className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Kitchen Display System</h1>
            <p className="text-xs text-slate-400">Auto-refreshes every 5 seconds</p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-3.5 py-1 text-xs font-semibold text-emerald-300">
          {orders.length} Active Orders
        </span>
      </div>

      {isLoading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-56 animate-pulse rounded-3xl bg-[#E8DFD5]/50" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-16 rounded-3xl border border-[#E8DFD5] bg-white p-12 text-center text-[#6B5E52]">
          All caught up! No active orders in the kitchen queue.
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => {
            const next = NEXT_STATUS[order.status];
            return (
              <div key={order.id} className="flex flex-col justify-between rounded-3xl border border-[#E8DFD5] bg-white p-5 shadow-xs">
                <div>
                  <div className="flex items-center justify-between border-b border-[#E8DFD5] pb-3">
                    <div>
                      <span className="text-lg font-bold text-[#1C140D]">{order.order_number}</span>
                      <p className="text-xs text-[#6B5E52]">
                        {order.order_type.replace('_', ' ')} {order.table_number ? `• Table ${order.table_number}` : ''}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="font-medium text-[#1C140D]">
                          {item.quantity}x {item.product_name}
                          {item.variant_name && <span className="text-xs text-[#6B5E52]"> ({item.variant_name})</span>}
                        </span>
                      </div>
                    ))}
                  </div>

                  {order.special_instructions && (
                    <div className="mt-3 rounded-xl bg-amber-50 p-2.5 text-xs font-medium text-amber-900">
                      Note: {order.special_instructions}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E8DFD5] pt-3">
                  <span className="flex items-center gap-1 text-xs text-[#6B5E52]">
                    <Clock className="h-3.5 w-3.5" /> {new Date(order.created_at).toLocaleTimeString()}
                  </span>
                  {next && (
                    <button
                      onClick={() => transitionMutation.mutate({ id: order.id, status: next })}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1C140D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-600"
                    >
                      Mark {next} <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
