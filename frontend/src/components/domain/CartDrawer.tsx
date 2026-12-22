import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { api } from '@/api/client';
import { OrderType } from '@/types';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const navigate = useNavigate();
  const { items, orderType, tableToken, tableNumber, couponCode, setOrderType, setCouponCode, updateQty, removeItem, clearCart, subtotal } =
    useCartStore();
  const [instructions, setInstructions] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const sub = subtotal();
  const tax = sub * 0.05;
  const total = sub + tax;

  const handleCheckout = async () => {
    setError('');
    setLoading(true);
    try {
      const payload = {
        order_type: orderType,
        table_token: tableToken,
        coupon_code: couponCode || undefined,
        delivery_address: orderType === 'DELIVERY' ? deliveryAddress : '',
        special_instructions: instructions,
        items: items.map((i) => ({
          product_id: i.product.id,
          variant_id: i.variant?.id ?? null,
          addon_ids: i.addons.map((a) => a.id),
          quantity: i.quantity,
        })),
      };
      const { data: order } = await api.post('/orders/', payload);
      clearCart();
      onClose();
      navigate(`/orders?new=${order.order_number}`);
    } catch (err: any) {
      setError(err.response?.data?.coupon_code || err.response?.data?.detail || 'Failed to place order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF7F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E8DFD5] bg-white px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold text-[#1C140D]">Your Order</h2>
            {tableNumber && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                Table {tableNumber}
              </span>
            )}
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-[#6B5E52] hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-[#6B5E52]">
              <ShoppingBag className="mb-3 h-12 w-12 text-[#E8DFD5]" />
              <p className="font-medium text-[#1C140D]">Your cart is empty</p>
              <p className="mt-1 text-sm">Add artisanal coffee or fresh bakes to get started.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {!tableToken && (
                <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white p-1.5 border border-[#E8DFD5]">
                  {(['DINE_IN', 'TAKEAWAY', 'DELIVERY'] as OrderType[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setOrderType(t)}
                      className={`rounded-xl py-2 text-xs font-semibold transition ${
                        orderType === t ? 'bg-[#1C140D] text-white' : 'text-[#6B5E52] hover:text-[#1C140D]'
                      }`}
                    >
                      {t.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              )}

              {items.map((item) => {
                const unit =
                  parseFloat(item.product.base_price) +
                  (item.variant ? parseFloat(item.variant.price_delta) : 0) +
                  item.addons.reduce((s, a) => s + parseFloat(a.price), 0);
                return (
                  <div key={item.key} className="rounded-2xl border border-[#E8DFD5] bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-semibold text-[#1C140D]">{item.product.name}</h4>
                        {item.variant && <p className="text-xs text-[#6B5E52]">{item.variant.name}</p>}
                        {item.addons.length > 0 && (
                          <p className="text-xs text-amber-700">+ {item.addons.map((a) => a.name).join(', ')}</p>
                        )}
                      </div>
                      <button onClick={() => removeItem(item.key)} className="text-gray-400 hover:text-red-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-[#E8DFD5] px-2.5 py-1">
                        <button onClick={() => updateQty(item.key, -1)} className="p-0.5 text-[#6B5E52]">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-xs font-semibold">{item.quantity}</span>
                        <button onClick={() => updateQty(item.key, 1)} className="p-0.5 text-[#6B5E52]">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-semibold text-[#1C140D]">₹{(unit * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}

              {orderType === 'DELIVERY' && (
                <textarea
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter delivery address..."
                  className="w-full rounded-2xl border border-[#E8DFD5] bg-white p-3 text-sm focus:border-amber-500 focus:outline-none"
                  rows={2}
                />
              )}

              <input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Coupon code (try CAFE10)"
                className="w-full rounded-2xl border border-[#E8DFD5] bg-white px-4 py-2.5 text-sm focus:border-amber-500 focus:outline-none"
              />

              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Special instructions (e.g., less sugar, extra hot)..."
                className="w-full rounded-2xl border border-[#E8DFD5] bg-white p-3 text-sm focus:border-amber-500 focus:outline-none"
                rows={2}
              />
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E8DFD5] bg-white p-6">
            {error && <p className="mb-3 rounded-xl bg-red-50 p-2.5 text-xs font-medium text-red-600">{error}</p>}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#6B5E52]">
                <span>Subtotal</span>
                <span>₹{sub.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#6B5E52]">
                <span>Taxes (5%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-[#E8DFD5] pt-2 text-base font-bold text-[#1C140D]">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>
            <button
              disabled={loading}
              onClick={handleCheckout}
              className="mt-4 w-full rounded-full bg-amber-600 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-amber-700 disabled:opacity-50"
            >
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
