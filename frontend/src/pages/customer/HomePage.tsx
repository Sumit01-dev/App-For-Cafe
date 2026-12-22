import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Clock, Star, Plus, Sparkles, Utensils, QrCode, Tag, History } from 'lucide-react';
import { api } from '@/api/client';
import { Category, Product } from '@/types';
import { ProductModal } from '@/components/domain/ProductModal';
import { useAuthStore } from '@/store/authStore';

export function HomePage() {
  const { user } = useAuthStore();
  const [selectedCat, setSelectedCat] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/menu/categories/')).data,
  });

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['products', selectedCat, search],
    queryFn: async () => {
      const params: Record<string, string | number> = {};
      if (selectedCat) params.category = selectedCat;
      if (search) params.search = search;
      return (await api.get('/menu/products/', { params })).data;
    },
  });

  const featuredProducts = products.filter((p) => p.is_featured);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6">
      {/* Luxury Dark Espresso Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#2F241C] bg-gradient-to-br from-[#261A12] via-[#1C140E] to-[#120D0A] px-6 py-8 shadow-2xl sm:px-10 sm:py-12">
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> {user ? `Welcome back, ${user.username}!` : 'Freshly Roasted Daily'}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#F7EFE5] sm:text-5xl">
              Artisanal Coffee &amp; <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">All-Day Kitchen</span>
            </h1>
            <p className="mt-2.5 text-xs text-[#A89888] sm:text-sm">
              Use code <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono font-bold text-amber-300">CAFE10</span> for 10% off orders above ₹200.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
            <a href="#menu-grid" className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#2F241C] bg-[#120D0A]/60 p-3 text-center backdrop-blur-md transition hover:border-amber-500/40">
              <Utensils className="h-5 w-5 text-amber-400" />
              <span className="text-[11px] font-medium text-[#F7EFE5]">Order Food</span>
            </a>
            <Link to="/orders" className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#2F241C] bg-[#120D0A]/60 p-3 text-center backdrop-blur-md transition hover:border-amber-500/40">
              <History className="h-5 w-5 text-amber-400" />
              <span className="text-[11px] font-medium text-[#F7EFE5]">My Orders</span>
            </Link>
            <a href="#featured" className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#2F241C] bg-[#120D0A]/60 p-3 text-center backdrop-blur-md transition hover:border-amber-500/40">
              <Tag className="h-5 w-5 text-amber-400" />
              <span className="text-[11px] font-medium text-[#F7EFE5]">Specials</span>
            </a>
            <Link to="/admin" className="flex flex-col items-center gap-1.5 rounded-2xl border border-[#2F241C] bg-[#120D0A]/60 p-3 text-center backdrop-blur-md transition hover:border-amber-500/40">
              <QrCode className="h-5 w-5 text-amber-400" />
              <span className="text-[11px] font-medium text-[#F7EFE5]">Table QR</span>
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-16 -top-16 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />
      </section>

      {/* Search Bar */}
      <div className="mt-6">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A89888]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search espresso, croissant, burger..."
            className="w-full rounded-2xl border border-[#2F241C] bg-[#1C1510] py-3 pl-11 pr-4 text-sm text-[#F7EFE5] placeholder-[#A89888] focus:border-amber-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCat(null)}
          className={`flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${
            selectedCat === null
              ? 'border-amber-500 bg-amber-500 text-[#120D0A] shadow-lg shadow-amber-500/20'
              : 'border-[#2F241C] bg-[#1C1510] text-[#A89888] hover:border-amber-500/40 hover:text-[#F7EFE5]'
          }`}
        >
          <span>All Menu</span>
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCat(cat.id)}
            className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-3 py-2 text-sm font-semibold transition ${
              selectedCat === cat.id
                ? 'border-amber-500 bg-amber-500 text-[#120D0A] shadow-lg shadow-amber-500/20'
                : 'border-[#2F241C] bg-[#1C1510] text-[#F7EFE5] hover:border-amber-500/40'
            }`}
          >
            {cat.image_url && <img src={cat.image_url} alt={cat.name} className="h-7 w-7 rounded-full object-cover" />}
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Featured Section */}
      {!selectedCat && !search && featuredProducts.length > 0 && (
        <section id="featured" className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#F7EFE5] sm:text-xl">Chef&apos;s Featured</h2>
            <span className="text-xs font-semibold text-amber-400">Bestsellers</span>
          </div>
          <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
            {featuredProducts.map((p) => (
              <div
                key={p.id}
                onClick={() => setActiveProduct(p)}
                className="w-60 shrink-0 cursor-pointer overflow-hidden rounded-3xl border border-[#2F241C] bg-[#1C1510] p-3 transition hover:-translate-y-1 hover:border-amber-500/50"
              >
                <div className="relative h-32 overflow-hidden rounded-2xl bg-[#261D16]">
                  {p.image_url && <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" />}
                  <span className="absolute left-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-[#120D0A]">
                    BESTSELLER
                  </span>
                </div>
                <h3 className="mt-2.5 truncate text-sm font-bold text-[#F7EFE5]">{p.name}</h3>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-amber-400">₹{p.base_price}</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-[#120D0A]">
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Full Menu Grid */}
      <section id="menu-grid" className="mt-8">
        <h2 className="text-lg font-bold text-[#F7EFE5] sm:text-xl">Explore Menu</h2>
        {isLoading ? (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 animate-pulse rounded-3xl bg-[#1C1510]" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-[#2F241C] bg-[#1C1510] p-12 text-center text-[#A89888]">
            <p className="text-lg font-semibold text-[#F7EFE5]">No items found</p>
            <p className="mt-1 text-sm">Try clearing your search or selecting another category.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <div
                key={product.id}
                onClick={() => setActiveProduct(product)}
                className="group cursor-pointer overflow-hidden rounded-3xl border border-[#2F241C] bg-[#1C1510] transition hover:-translate-y-1 hover:border-amber-500/50 hover:shadow-xl hover:shadow-amber-500/5"
              >
                <div className="relative h-48 overflow-hidden bg-[#261D16]">
                  {product.image_url && (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  )}
                  <span
                    className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      product.is_veg ? 'bg-emerald-500/90 text-white' : 'bg-rose-500/90 text-white'
                    }`}
                  >
                    {product.is_veg ? 'VEG' : 'NON-VEG'}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                        {product.category_name}
                      </span>
                      <h3 className="mt-0.5 text-lg font-bold text-[#F7EFE5]">{product.name}</h3>
                    </div>
                    <span className="text-lg font-extrabold text-amber-400">₹{product.base_price}</span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs text-[#A89888]">{product.description}</p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#2F241C] pt-3">
                    <div className="flex items-center gap-3 text-xs text-[#A89888]">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {product.prep_time_minutes}m
                      </span>
                      {product.avg_rating && (
                        <span className="flex items-center gap-1 font-medium text-amber-400">
                          <Star className="h-3.5 w-3.5 fill-amber-400" /> {product.avg_rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <button className="flex items-center gap-1 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-[#120D0A] transition group-hover:bg-amber-400">
                      <Plus className="h-3.5 w-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {activeProduct && <ProductModal product={activeProduct} onClose={() => setActiveProduct(null)} />}
    </div>
  );
}
