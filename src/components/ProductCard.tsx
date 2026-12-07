import { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import type { BakeryProduct } from '../types';
import { formatCurrency } from '../utils/bakery';
import { ProductArtwork } from './ProductArtwork';

interface ProductCardProps {
  product: BakeryProduct;
  currencySymbol: string;
  cartQuantity: number;
  onSelectProduct: (product: BakeryProduct) => void;
}

export function ProductCard({
  product,
  currencySymbol,
  cartQuantity,
  onSelectProduct,
}: ProductCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const hasImage = Boolean(product.imageUrl) && !imageError;

  let priceDisplay = 'Price on request';
  if (product.variants && product.variants.length > 0) {
    const minPrice = Math.min(...product.variants.map((v) => v.price));
    priceDisplay = `From ${formatCurrency(minPrice, currencySymbol)}`;
  } else if (typeof product.price === 'number') {
    priceDisplay = formatCurrency(product.price, currencySymbol);
  }

  const buttonLabel = !product.inStock
    ? 'Sold out'
    : product.isCustomCake
      ? 'Request Quote'
      : product.variants && product.variants.length > 0
        ? 'Choose Size'
        : 'Add';

  return (
    <article className="group bg-white rounded-2xl border border-[#EAE2D9] overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] w-full bg-[#F5EFE8] overflow-hidden">
        {hasImage ? (
          <>
            {!imageLoaded && (
              <div
                className="absolute inset-0 skeleton-shimmer"
                aria-hidden="true"
              />
            )}
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              className={`w-full h-full object-cover transition-opacity duration-200 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              } ${!product.inStock ? 'grayscale opacity-75' : ''}`}
            />
          </>
        ) : (
          <div className={!product.inStock ? 'grayscale opacity-75 w-full h-full' : 'w-full h-full'}>
            <ProductArtwork
              kind={product.artworkFallback}
              title={product.name}
            />
          </div>
        )}

        {!product.inStock && (
          <div className="absolute inset-0 bg-black/35 flex items-center justify-center p-2">
            <span className="bg-white/95 text-[#1F1714] text-xs font-semibold px-3 py-1 rounded-md">
              Sold out
            </span>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-[#7A685F] truncate">
            {product.category}
          </p>
          <h3 className="mt-0.5 text-[15px] sm:text-base font-semibold text-[#1F1714] leading-snug">
            {product.name}
          </h3>
          <p className="mt-1 text-xs sm:text-[13px] text-[#6E5D55] line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-1 flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm sm:text-[15px] font-bold text-[#1F1714] tabular-nums">
              {priceDisplay}
            </span>
            {cartQuantity > 0 && (
              <span className="text-xs font-semibold text-[var(--brand)] tabular-nums">
                {cartQuantity} in cart
              </span>
            )}
          </div>

          {product.priceNote && product.price === null && (
            <p className="text-[11px] text-[#7A685F] -mt-1.5">
              {product.priceNote}
            </p>
          )}

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => onSelectProduct(product)}
            className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)] ${
              !product.inStock
                ? 'bg-[#EFE9E2] text-[#8F7E75] cursor-not-allowed'
                : product.isCustomCake
                  ? 'bg-[var(--brand-soft)] text-[var(--brand)] border border-[var(--brand-border)] hover:bg-[var(--brand)] hover:text-white'
                  : 'bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] active:scale-[0.98]'
            }`}
          >
            {product.inStock && (
              product.isCustomCake ? (
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              )
            )}
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
