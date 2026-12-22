import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  IndianRupee,
  ShoppingBag,
  QrCode,
  TrendingUp,
  UtensilsCrossed,
  Clock,
} from 'lucide-react';
import { api } from '@/api/client';
import { CafeTable, Category, Order } from '@/types';

interface AnalyticsData {
  total_revenue: string;
  today_revenue: string;
  total_orders: number;
  today_orders: number;
  top_products: { product_name: string; qty: number; revenue: string }[];
}

export function AdminPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'overview' | 'tables' | 'orders' | 'menu'>('overview');
  const [catName, setCatName] = useState('');
  const [catImg, setCatImg] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCat, setProdCat] = useState('');
  const [prodImg, setProdImg] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [menuMsg, setMenuMsg] = useState('');

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/menu/categories/')).data,
  });

  const createCatMutation = useMutation({
    mutationFn: async () =>
      api.post('/menu/categories/', {
        name: catName,
        slug: catName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        image_url: catImg,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setCatName('');
      setCatImg('');
      setMenuMsg('Category created!');
    },
  });

  const createProdMutation = useMutation({
    mutationFn: async () =>
      api.post('/menu/products/', {
        category: Number(prodCat),
        name: prodName,
        slug: prodName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-4),
        base_price: prodPrice,
        image_url: prodImg,
        description: prodDesc,
        is_veg: true,
        is_available: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setProdName('');
      setProdPrice('');
      setProdImg('');
      setProdDesc('');
      setMenuMsg('Product added to menu!');
    },
  });

  const { data: analytics } = useQuery<AnalyticsData>({
    queryKey: ['analytics'],
    queryFn: async () => (await api.get('/analytics/dashboard/')).data,
  });

  const { data: tables = [] } = useQuery<CafeTable[]>({
    queryKey: ['tables'],
    queryFn: async () => (await api.get('/cafe/tables/')).data,
  });

  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ['admin-orders'],
    queryFn: async () => (await api.get('/orders/')).data,
  });

  const avgTicket =
    analytics && analytics.total_orders > 0
      ? (parseFloat(analytics.total_revenue) / analytics.total_orders).toFixed(2)
      : '0.00';

  return (
    <div className="mx-auto flex min-h-[calc(100vh-65px)] max-w-7xl flex-col md:flex-row">
      {/* Dark Sidebar (DineLink style) */}
      <aside className="w-full shrink-0 bg-[#14171F] p-5 text-gray-300 md:w-60">
        <div className="mb-6 flex items-center gap-2.5 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white">
            <LayoutDashboard className="h-4 w-4" />
          </div>
          <span className="text-base font-bold text-white">CafeOS Admin</span>
        </div>

        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              activeTab === 'overview' ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <TrendingUp className="h-4 w-4 text-amber-400" /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab('tables')}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              activeTab === 'tables' ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <QrCode className="h-4 w-4 text-amber-400" /> Tables &amp; QR
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              activeTab === 'orders' ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <ShoppingBag className="h-4 w-4 text-amber-400" /> Recent Orders
          </button>
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              activeTab === 'menu' ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'
            }`}
          >
            <UtensilsCrossed className="h-4 w-4 text-amber-400" /> Menu Manager
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 bg-[#F8F9FB] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#14171F]">Dashboard</h1>
            <p className="text-xs text-gray-500">{new Date().toDateString()}</p>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
            Live Cafe Status: Open
          </span>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
            <span className="text-xs font-medium text-gray-500">Today&apos;s Revenue</span>
            <p className="mt-2 flex items-center text-2xl font-extrabold text-[#14171F]">
              <IndianRupee className="h-5 w-5 text-amber-600" />
              {analytics?.today_revenue ?? '0.00'}
            </p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Live Today
            </span>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
            <span className="text-xs font-medium text-gray-500">Total Orders</span>
            <p className="mt-2 flex items-center gap-2 text-2xl font-extrabold text-[#14171F]">
              <ShoppingBag className="h-5 w-5 text-amber-600" />
              {analytics?.total_orders ?? 0}
            </p>
            <span className="mt-2 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              {analytics?.today_orders ?? 0} today
            </span>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
            <span className="text-xs font-medium text-gray-500">Avg Ticket</span>
            <p className="mt-2 flex items-center text-2xl font-extrabold text-[#14171F]">
              <IndianRupee className="h-5 w-5 text-amber-600" />
              {avgTicket}
            </p>
            <span className="mt-2 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
              Per Order
            </span>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
            <span className="text-xs font-medium text-gray-500">Total Revenue</span>
            <p className="mt-2 flex items-center text-2xl font-extrabold text-[#14171F]">
              <IndianRupee className="h-5 w-5 text-amber-600" />
              {analytics?.total_revenue ?? '0.00'}
            </p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              All Time
            </span>
          </div>
        </div>

        {/* Table Management Grid + Top Selling Items */}
        {(activeTab === 'overview' || activeTab === 'tables') && (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#14171F]">Table Management &amp; QR</h2>
                <span className="text-xs text-gray-500">{tables.length} Tables</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {tables.map((t, idx) => {
                  const isOccupied = idx % 3 === 0;
                  return (
                    <a
                      key={t.id}
                      href={`/t/${t.qr_token}`}
                      className={`rounded-xl border p-3.5 transition hover:shadow-sm ${
                        isOccupied
                          ? 'border-orange-200 bg-orange-50/80'
                          : 'border-emerald-200 bg-emerald-50/70'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#14171F]">Table {t.table_number}</span>
                        <QrCode className="h-4 w-4 text-gray-500" />
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-gray-600">
                        {isOccupied ? 'Active QR' : 'Available'} • {t.capacity} seats
                      </p>
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="h-4 w-4 text-amber-600" />
                <h2 className="text-base font-bold text-[#14171F]">Top Selling Items</h2>
              </div>
              <div className="mt-4 space-y-3">
                {analytics?.top_products?.length ? (
                  analytics.top_products.map((item) => (
                    <div key={item.product_name} className="flex items-center justify-between border-b border-gray-100 pb-2.5 text-sm">
                      <div>
                        <p className="font-semibold text-[#14171F]">{item.product_name}</p>
                        <p className="text-xs text-gray-500">{item.qty} sold</p>
                      </div>
                      <span className="font-bold text-[#14171F]">₹{item.revenue}</span>
                    </div>
                  ))
                ) : (
                  <p className="py-6 text-center text-xs text-gray-400">No sales data yet</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Recent Orders Table */}
        {(activeTab === 'overview' || activeTab === 'orders') && (
          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#14171F]">Recent Orders</h2>
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <Clock className="h-3.5 w-3.5" /> Live
              </span>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs text-gray-500">
                    <th className="pb-2 font-medium">Order ID</th>
                    <th className="pb-2 font-medium">Type</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders.slice(0, 8).map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5 font-semibold text-[#14171F]">{o.order_number}</td>
                      <td className="py-2.5 text-gray-600">{o.order_type.replace('_', ' ')}</td>
                      <td className="py-2.5">
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          {o.status}
                        </span>
                      </td>
                      <td className="py-2.5 font-bold text-[#14171F]">₹{o.total_amount}</td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-xs text-gray-400">
                        No orders yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Menu Manager (Create Category & Product) */}
        {activeTab === 'menu' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
              <h2 className="text-base font-bold text-[#14171F]">Create Food Category</h2>
              {menuMsg && <p className="mt-2 rounded-lg bg-emerald-50 p-2 text-xs font-semibold text-emerald-700">{menuMsg}</p>}
              <div className="mt-4 space-y-3">
                <input
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Category name (e.g. Smoothies)"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-[#14171F]"
                />
                <input
                  value={catImg}
                  onChange={(e) => setCatImg(e.target.value)}
                  placeholder="Image URL (optional)"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-[#14171F]"
                />
                <button
                  disabled={!catName || createCatMutation.isPending}
                  onClick={() => createCatMutation.mutate()}
                  className="w-full rounded-xl bg-[#14171F] py-2.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
                >
                  {createCatMutation.isPending ? 'Creating...' : 'Create Category'}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
              <h2 className="text-base font-bold text-[#14171F]">Add Food Product</h2>
              <div className="mt-4 space-y-3">
                <select
                  value={prodCat}
                  onChange={(e) => setProdCat(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-[#14171F]"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Product name (e.g. Berry Smoothie)"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-[#14171F]"
                />
                <input
                  type="number"
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  placeholder="Base Price (₹)"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-[#14171F]"
                />
                <input
                  value={prodImg}
                  onChange={(e) => setProdImg(e.target.value)}
                  placeholder="Product Image URL"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-[#14171F]"
                />
                <textarea
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Short description..."
                  rows={2}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-[#14171F]"
                />
                <button
                  disabled={!prodCat || !prodName || !prodPrice || createProdMutation.isPending}
                  onClick={() => createProdMutation.mutate()}
                  className="w-full rounded-xl bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                >
                  {createProdMutation.isPending ? 'Adding...' : 'Add Product'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
