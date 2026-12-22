import { create } from 'zustand';
import { OrderType, Product, ProductAddon, ProductVariant } from '@/types';

export interface CartItem {
  key: string;
  product: Product;
  variant: ProductVariant | null;
  addons: ProductAddon[];
  quantity: number;
}

interface CartState {
  items: CartItem[];
  orderType: OrderType;
  tableToken: string | null;
  tableNumber: string | null;
  couponCode: string;
  setOrderType: (type: OrderType) => void;
  setTable: (token: string | null, number: string | null) => void;
  setCouponCode: (code: string) => void;
  addItem: (product: Product, variant: ProductVariant | null, addons: ProductAddon[], quantity?: number) => void;
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  subtotal: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  orderType: 'DINE_IN',
  tableToken: null,
  tableNumber: null,
  couponCode: '',
  setOrderType: (orderType) => set({ orderType }),
  setTable: (tableToken, tableNumber) => set({ tableToken, tableNumber, orderType: 'DINE_IN' }),
  setCouponCode: (couponCode) => set({ couponCode }),
  addItem: (product, variant, addons, quantity = 1) => {
    const addonIds = addons.map((a) => a.id).sort().join(',');
    const key = `${product.id}-${variant?.id ?? 'base'}-${addonIds}`;
    const existing = get().items.find((i) => i.key === key);
    if (existing) {
      set({
        items: get().items.map((i) => (i.key === key ? { ...i, quantity: i.quantity + quantity } : i)),
      });
    } else {
      set({ items: [...get().items, { key, product, variant, addons, quantity }] });
    }
  },
  updateQty: (key, delta) => {
    set({
      items: get()
        .items.map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    });
  },
  removeItem: (key) => set({ items: get().items.filter((i) => i.key !== key) }),
  clearCart: () => set({ items: [], couponCode: '' }),
  subtotal: () =>
    get().items.reduce((sum, item) => {
      const base = parseFloat(item.product.base_price);
      const varDelta = item.variant ? parseFloat(item.variant.price_delta) : 0;
      const addonsTotal = item.addons.reduce((a, b) => a + parseFloat(b.price), 0);
      return sum + (base + varDelta + addonsTotal) * item.quantity;
    }, 0),
}));
