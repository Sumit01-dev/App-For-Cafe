import { useState } from 'react';
import { X, Plus, Minus, Check } from 'lucide-react';
import { Product, ProductAddon, ProductVariant } from '@/types';
import { useCartStore } from '@/store/cartStore';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const { addItem } = useCartStore();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants.length > 0 ? product.variants[0] : null
  );
  const [selectedAddons, setSelectedAddons] = useState<ProductAddon[]>([]);
  const [quantity, setQuantity] = useState(1);

  const toggleAddon = (addon: ProductAddon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id) ? prev.filter((a) => a.id !== addon.id) : [...prev, addon]
    );
  };

  const unitPrice =
    parseFloat(product.base_price) +
    (selectedVariant ? parseFloat(selectedVariant.price_delta) : 0) +
    selectedAddons.reduce((s, a) => s + parseFloat(a.price), 0);

  const handleAdd = () => {
    addItem(product, selectedVariant, selectedAddons, quantity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-[#1C140D] shadow-md hover:bg-white"
        >
          <X className="h-5 w-5" />
        </button>

        {product.image_url && (
          <img src={product.image_url} alt={product.name} className="h-52 w-full object-cover" />
        )}

        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                {product.category_name}
              </span>
              <h3 className="mt-1 text-2xl font-bold text-[#1C140D]">{product.name}</h3>
            </div>
            <span className="text-xl font-bold text-[#1C140D]">₹{unitPrice.toFixed(2)}</span>
          </div>
          <p className="mt-2 text-sm text-[#6B5E52]">{product.description}</p>

          {product.variants.length > 0 && (
            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#6B5E52]">Size / Variant</h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                      selectedVariant?.id === v.id
                        ? 'border-amber-600 bg-amber-50 text-amber-900'
                        : 'border-[#E8DFD5] text-[#6B5E52] hover:border-amber-300'
                    }`}
                  >
                    {v.name} {parseFloat(v.price_delta) > 0 && `(+₹${v.price_delta})`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.addons.length > 0 && (
            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#6B5E52]">Add-ons</h4>
              <div className="mt-2 space-y-2">
                {product.addons.map((a) => {
                  const checked = selectedAddons.some((x) => x.id === a.id);
                  return (
                    <button
                      key={a.id}
                      onClick={() => toggleAddon(a)}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-sm transition ${
                        checked ? 'border-amber-600 bg-amber-50 text-amber-900' : 'border-[#E8DFD5] text-[#1C140D]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            checked ? 'border-amber-600 bg-amber-600 text-white' : 'border-gray-300'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3" />}
                        </span>
                        {a.name}
                      </span>
                      <span className="font-medium">+₹{a.price}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#E8DFD5] pt-5">
            <div className="flex items-center gap-3 rounded-full border border-[#E8DFD5] px-3 py-1.5">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-1 text-[#6B5E52] hover:text-[#1C140D]">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-6 text-center font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="p-1 text-[#6B5E52] hover:text-[#1C140D]">
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={handleAdd}
              className="flex-1 rounded-full bg-[#1C140D] py-3 text-sm font-semibold text-[#FAF7F2] shadow-md transition hover:bg-[#33261A]"
            >
              Add to Cart — ₹{(unitPrice * quantity).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
