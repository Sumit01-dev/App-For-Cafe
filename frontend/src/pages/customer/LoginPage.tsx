import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Coffee } from 'lucide-react';
import { api } from '@/api/client';
import { useAuthStore } from '@/store/authStore';

export function LoginPage() {
  const navigate = useNavigate();
  const { fetchMe } = useAuthStore();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        await api.post('/auth/register/', { email, username, password });
      }
      const { data } = await api.post('/auth/login/', { email, password });
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      await fetchMe();
      const role = useAuthStore.getState().user?.role;
      if (role === 'KITCHEN_STAFF') navigate('/kitchen');
      else if (role === 'CASHIER') navigate('/pos');
      else if (role && ['SUPER_ADMIN', 'CAFE_OWNER', 'MANAGER'].includes(role)) navigate('/admin');
      else navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Authentication failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (e: string, p: string) => {
    setIsRegister(false);
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#2F241C] bg-[#1C1510] p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 text-[#120D0A] shadow-lg shadow-amber-500/20">
            <Coffee className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#F7EFE5]">
            {isRegister ? 'Create your account' : 'Welcome back to CafeOS'}
          </h1>
          <p className="mt-1 text-sm text-[#A89888]">
            {isRegister ? 'Join for faster checkout & order tracking' : 'Sign in to manage orders or your cafe'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs font-medium text-red-400">{error}</p>}
          {isRegister && (
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="w-full rounded-2xl border border-[#2F241C] bg-[#120D0A] px-4 py-3 text-sm text-[#F7EFE5] placeholder-[#A89888] focus:border-amber-500 focus:outline-none"
            />
          )}
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full rounded-2xl border border-[#2F241C] bg-[#120D0A] px-4 py-3 text-sm text-[#F7EFE5] placeholder-[#A89888] focus:border-amber-500 focus:outline-none"
          />
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-2xl border border-[#2F241C] bg-[#120D0A] px-4 py-3 text-sm text-[#F7EFE5] placeholder-[#A89888] focus:border-amber-500 focus:outline-none"
          />
          <button
            disabled={loading}
            className="w-full rounded-full bg-gradient-to-r from-amber-500 to-amber-600 py-3 text-sm font-bold text-[#120D0A] shadow-lg shadow-amber-500/20 transition hover:from-amber-400 hover:to-amber-500 disabled:opacity-50"
          >
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-[#A89888]">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button onClick={() => setIsRegister(!isRegister)} className="font-semibold text-amber-400 hover:underline">
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </div>

        <div className="mt-6 border-t border-[#2F241C] pt-4">
          <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-[#A89888]">
            Demo Quick-Fill
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs text-[#F7EFE5]">
            <button onClick={() => quickFill('owner@cafeos.in', 'owner123')} className="rounded-xl border border-[#2F241C] bg-[#120D0A] py-2 font-medium hover:border-amber-500/50">
              Owner
            </button>
            <button onClick={() => quickFill('kitchen@cafeos.in', 'kitchen123')} className="rounded-xl border border-[#2F241C] bg-[#120D0A] py-2 font-medium hover:border-amber-500/50">
              Kitchen
            </button>
            <button onClick={() => quickFill('cashier@cafeos.in', 'cashier123')} className="rounded-xl border border-[#2F241C] bg-[#120D0A] py-2 font-medium hover:border-amber-500/50">
              Cashier
            </button>
            <button onClick={() => quickFill('customer@cafeos.in', 'customer123')} className="rounded-xl border border-[#2F241C] bg-[#120D0A] py-2 font-medium hover:border-amber-500/50">
              Customer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
