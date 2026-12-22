import { Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, ClipboardList, User } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';

interface MobileBottomNavProps {
  onOpenCart: () => void;
}

export function MobileBottomNav({ onOpenCart }: MobileBottomNavProps) {
  const location = useLocation();
  const { items } = useCartStore();
  const { user } = useAuthStore();
  const count = items.reduce((s, i) => s + i.quantity, 0);

  if (['/kitchen', '/pos', '/admin'].some((p) => location.pathname.startsWith(p))) {
    return null;
  }

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[#E8DFD5] bg-white/95 py-2 backdrop-blur-md md:hidden">
      <Link
        to="/"
        className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
          location.pathname === '/' ? 'text-amber-700 font-semibold' : 'text-[#6B5E52]'
        }`}
      >
        <Home className="h-5 w-5" />
        <span>Home</span>
      </Link>

      <Link
        to="/orders"
        className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
          location.pathname === '/orders' ? 'text-amber-700 font-semibold' : 'text-[#6B5E52]'
        }`}
      >
        <ClipboardList className="h-5 w-5" />
        <span>Orders</span>
      </Link>

      <button
        onClick={onOpenCart}
        className="relative flex flex-col items-center gap-0.5 text-[11px] font-medium text-[#6B5E52]"
      >
        <div className="relative">
          <ShoppingBag className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute -right-2 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
              {count}
            </span>
          )}
        </div>
        <span>Cart</span>
      </button>

      <Link
        to={user ? '/orders' : '/login'}
        className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
          location.pathname === '/login' ? 'text-amber-700 font-semibold' : 'text-[#6B5E52]'
        }`}
      >
        <User className="h-5 w-5" />
        <span>{user ? user.username : 'Sign In'}</span>
      </Link>
    </nav>
  );
}
