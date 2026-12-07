import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import type { BakeryProduct, ProductVariant } from '../types';
import { formatCurrency } from '../utils/bakery';

interface VariantSheetProps {
  product: BakeryProduct | null;
  currencySymbol: string;
  onClose: () => void;
  onAddToCart: (
    product: BakeryProduct,
    variant: ProductVariant,
    quantity: number,
  ) => void;
}

export function VariantSheet({
  product,
  currencySymbol,
  onClose,
  onAddToCart,
}: VariantSheetProps) {
  const variants = product?.variants ?? [];
  const [selectedLabel, setSelectedLabel] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (product && product.variants && product.variants.length > 0) {
      setSelectedLabel(product.variants[0].label);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product || variants.length === 0) return null;

  const activeVariant =
    variants.find((v) => v.label === selectedLabel) ?? variants[0];
  const lineTotal = activeVariant.price * quantity;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#EAE2D9] shadow-xl overflow-hidden transition-transform duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#DDD2C7] rounded-full mx-auto mt-3 sm:hidden" />

        <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 border-b border-[#F1EAE1]">
          <div>
            <p className="text-xs font-medium text-[#7A685F]">{product.category}</p>
            <h2
              id="variant-sheet-title"
              className="font-display text-xl font-semibold text-[#1F1714] mt-0.5"
            >
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size selector"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#6E5D55] hover:bg-[#F5EFE8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <p className="text-sm text-[#6E5D55] leading-relaxed">
            {product.description}
          </p>

          <div>
            <p className="text-sm font-semibold text-[#1F1714] mb-2.5">
              Choose cake size
            </p>
            <div className="space-y-2" role="radiogroup" aria-label="Cake sizes">
              {variants.map((variant) => {
                const isSelected = variant.label === activeVariant.label;
                return (
                  <button
                    key={variant.label}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedLabel(variant.label)}
                    className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[#1F1714]'
                        : 'bg-white border-[#EAE2D9] text-[#1F1714] hover:border-[#CBBDB0]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          isSelected
                            ? 'border-[var(--brand)]'
                            : 'border-[#B8AAA0]'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-[var(--brand)]" />
                        )}
                      </span>
                      <span className="text-sm font-semibold">{variant.label}</span>
                    </span>
                    <span className="text-sm font-bold tabular-nums">
                      {formatCurrency(variant.price, currencySymbol)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-semibold text-[#1F1714]">Quantity</span>
            <div className="inline-flex items-center border border-[#EAE2D9] rounded-xl bg-[#FBF8F4]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1F1714] hover:bg-[#EFE7DE] rounded-l-xl cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#1F1714] hover:bg-[#EFE7DE] rounded-r-xl cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="px-5 pb-6 pt-3 border-t border-[#F1EAE1] bg-white">
          <button
            type="button"
            onClick={() => {
              onAddToCart(product, activeVariant, quantity);
              onClose();
            }}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.99]"
          >
            <span>Add to Cart</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatCurrency(lineTotal, currencySymbol)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
