import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '@/api/client';
import { useCartStore } from '@/store/cartStore';
import { CafeTable } from '@/types';

export function TableQRPage() {
  const { tableToken } = useParams<{ tableToken: string }>();
  const navigate = useNavigate();
  const { setTable } = useCartStore();

  useEffect(() => {
    if (!tableToken) return;
    api
      .get<CafeTable>(`/cafe/tables/resolve/${tableToken}/`)
      .then(({ data }) => {
        setTable(data.qr_token, data.table_number);
        navigate('/', { replace: true });
      })
      .catch(() => {
        navigate('/', { replace: true });
      });
  }, [tableToken, setTable, navigate]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#6B5E52]">
      Connecting to your table...
    </div>
  );
}
