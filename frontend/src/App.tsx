import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { Navbar } from '@/components/domain/Navbar';
import { CartDrawer } from '@/components/domain/CartDrawer';
import { HomePage } from '@/pages/customer/HomePage';
import { LoginPage } from '@/pages/customer/LoginPage';
import { OrdersPage } from '@/pages/customer/OrdersPage';
import { TableQRPage } from '@/pages/qr/TableQRPage';
import { KitchenPage } from '@/pages/kitchen/KitchenPage';
import { POSPage } from '@/pages/pos/POSPage';
import { AdminPage } from '@/pages/admin/AdminPage';

const queryClient = new QueryClient();

function AppShell() {
  const { fetchMe } = useAuthStore();
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  return (
    <div className="min-h-screen bg-[#120D0A] text-[#F7EFE5]">
      <Navbar onOpenCart={() => setCartOpen(true)} />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/t/:tableToken" element={<TableQRPage />} />
          <Route path="/kitchen" element={<KitchenPage />} />
          <Route path="/pos" element={<POSPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <footer className="border-t border-[#2F241C] bg-[#120D0A] py-4 text-center text-xs text-[#A89888]">
        Built &amp; Designed by <span className="font-semibold text-amber-400">Sumit Shrivastav</span>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
