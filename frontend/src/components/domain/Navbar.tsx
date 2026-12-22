import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Coffee, ShoppingBag, User as UserIcon, LogOut, ChefHat, Monitor, LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';

interface NavbarProps {
  onOpenCart: () => void;
}

export function Navbar({ onOpenCart }: NavbarProps) {
  const { user, logout } = useAuthStore();
  const { items, tableNumber } = useCartStore();
  const location = useLocation();
  const navigate = useNavigate();
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const role = user?.role;
  const isOwnerOrManager = role && ['SUPER_ADMIN', 'CAFE_OWNER', 'MANAGER'].includes(role);
  const canSeeKDS = role === 'KITCHEN_STAFF' || isOwnerOrManager;
  const canSeePOS = role === 'CASHIER' || isOwnerOrManager;
  const isCustomerOrGuest = !role || role === 'CUSTOMER' || isOwnerOrManager;

  return (
    <header className="sticky top-0 z-40 border-b border-[#2F241C] bg-[#120D0A]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 text-[#120D0A] shadow-lg shadow-amber-500/20">
            <Coffee className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-[#F7EFE5]">CafeOS</span>
            {tableNumber && (
              <span className="ml-2 rounded-full bg-amber-500/20 border border-amber-500/30 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                Table {tableNumber}
              </span>
            )}
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-[#A89888] md:flex">
          {isCustomerOrGuest && (
            <Link to="/" className={location.pathname === '/' ? 'text-amber-400 font-semibold' : 'hover:text-[#F7EFE5]'}>
              Menu
            </Link>
          )}
          {user && isCustomerOrGuest && (
            <Link to="/orders" className={location.pathname === '/orders' ? 'text-amber-400 font-semibold' : 'hover:text-[#F7EFE5]'}>
              My Orders
            </Link>
          )}
          {canSeeKDS && (
            <Link to="/kitchen" className={`flex items-center gap-1.5 ${location.pathname === '/kitchen' ? 'text-amber-400 font-semibold' : 'hover:text-[#F7EFE5]'}`}>
              <ChefHat className="h-4 w-4 text-amber-400" /> KDS
            </Link>
          )}
          {canSeePOS && (
            <Link to="/pos" className={`flex items-center gap-1.5 ${location.pathname === '/pos' ? 'text-amber-400 font-semibold' : 'hover:text-[#F7EFE5]'}`}>
              <Monitor className="h-4 w-4 text-amber-400" /> POS
            </Link>
          )}
          {isOwnerOrManager && (
            <Link to="/admin" className={`flex items-center gap-1.5 ${location.pathname === '/admin' ? 'text-amber-400 font-semibold' : 'hover:text-[#F7EFE5]'}`}>
              <LayoutDashboard className="h-4 w-4 text-amber-400" /> Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2 text-sm font-bold text-[#120D0A] shadow-lg shadow-amber-500/20 transition hover:from-amber-400 hover:to-amber-500"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {itemCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#120D0A] text-xs font-bold text-amber-400">
                {itemCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-xs font-medium text-[#A89888] sm:inline">{user.username}</span>
              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                title="Logout"
                className="rounded-full border border-[#2F241C] bg-[#1C1510] p-2 text-[#A89888] transition hover:border-red-500/40 hover:text-red-400"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 rounded-full border border-[#2F241C] bg-[#1C1510] px-4 py-2 text-sm font-medium text-[#F7EFE5] transition hover:border-amber-500/50"
            >
              <UserIcon className="h-4 w-4 text-amber-400" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
