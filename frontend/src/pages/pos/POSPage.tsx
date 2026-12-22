import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Monitor, Plus, Minus, CheckCircle2 } from 'lucide-react';
import { api } from '@/api/client';
import { Order, Product } from '@/types';

interface POSItem {
  product: Product;
  quantity: number;
}

export function POSPage() {
  const queryClient = useQueryClient();
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ['pos-products'],
    queryFn: async () => (await api.get('/menu/products/')).data,
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ['pos-orders'],
    queryFn: async () => (await api.get('/orders/')).data,
    refetchInterval: 5000,
  });

  const unpaidOrders = orders.filter((o) => !o.is_paid && o.status !== 'CANCELLED');

  const approveOrderPayment = async (orderId: number, payMethod: 'CASH' | 'CARD' | 'UPI') => {
    await api.post('/payments/pos/record/', { order_id: orderId, method: payMethod });
    queryClient.invalidateQueries({ queryKey: ['pos-orders'] });
    setReceipt(`Payment approved for order #${orderId}`);
  };

  const [cart, setCart] = useState<POSItem[]>([]);
  const [method, setMethod] = useState<'CASH' | 'CARD' | 'UPI'>('CASH');
  const [receipt, setReceipt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const addProduct = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) => (i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev.map((i) => (i.product.id === id ? { ...i, quantity: i.quantity + delta } : i)).filter((i) => i.quantity > 0)
    );
  };

  const subtotal = cart.reduce((s, i) => s + parseFloat(i.product.base_price) * i.quantity, 0);
  const total = subtotal * 1.05;

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const { data: order } = await api.post('/orders/', {
        order_type: 'POS',
        items: cart.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
      });
      await api.post('/payments/pos/record/', { order_id: order.id, method });
      setReceipt(order.order_number);
      setCart([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-65px)] bg-stone-100 px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-7xl">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-700 text-white">
          <Monitor className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cashier POS Terminal</h1>
          <p className="text-xs text-teal-700">Fast walk-in billing &amp; receipt generation</p>
        </div>
      </div>

      {receipt && (
        <div className="mt-4 flex items-center justify-between rounded-2xl bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> Sale recorded! Order {receipt} sent to kitchen.
          </span>
          <button onClick={() => setReceipt(null)} className="text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {products.map((p) => (
            <button
              key={p.id}
              onClick={() => addProduct(p)}
              className="flex items-center justify-between rounded-2xl border border-[#E8DFD5] bg-white p-4 text-left transition hover:border-amber-500 hover:shadow-sm"
            >
              <div>
                <span className="text-[11px] font-semibold uppercase text-amber-700">{p.category_name}</span>
                <h3 className="font-bold text-[#1C140D]">{p.name}</h3>
                <span className="text-sm font-semibold text-[#6B5E52]">₹{p.base_price}</span>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF7F2] text-[#1C140D]">
                <Plus className="h-4 w-4" />
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-3xl border border-[#E8DFD5] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#1C140D]">Current Bill</h2>
          <div className="mt-4 space-y-3">
            {cart.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#6B5E52]">Tap products to add to bill</p>
            ) : (
              cart.map((item) => (
                <div key={item.product.id} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[#1C140D]">{item.product.name}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item.product.id, -1)} className="rounded-full border p-1">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQty(item.product.id, 1)} className="rounded-full border p-1">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-6 border-t border-[#E8DFD5] pt-4 text-sm">
            <div className="flex justify-between text-[#6B5E52]">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="mt-1 flex justify-between text-base font-bold text-[#1C140D]">
              <span>Total (incl. 5% tax)</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {(['CASH', 'CARD', 'UPI'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMethod(m)}
                className={`rounded-xl py-2 text-xs font-semibold ${
                  method === m ? 'bg-[#1C140D] text-white' : 'border border-[#E8DFD5] text-[#6B5E52]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            disabled={loading || cart.length === 0}
            onClick={handleCompleteSale}
            className="mt-4 w-full rounded-full bg-amber-600 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Complete & Record Payment'}
          </button>
        </div>
      </div>

      {/* Pending Customer Payments for Cashier Approval */}
      <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Pending Customer Payments ({unpaidOrders.length})</h2>
        {unpaidOrders.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">All customer orders are paid.</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {unpaidOrders.map((o) => (
              <div key={o.id} className="rounded-2xl border border-stone-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{o.order_number}</span>
                  <span className="font-bold text-amber-700">₹{o.total_amount}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {o.order_type.replace('_', ' ')} {o.table_number ? `• Table ${o.table_number}` : ''}
                </p>
                <button
                  onClick={() => approveOrderPayment(o.id, method)}
                  className="mt-3 w-full rounded-xl bg-teal-700 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  Approve Payment ({method})
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
