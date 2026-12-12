import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { toggleWishlist, isInWishlist } = useCart();
  const wished = isInWishlist(product.id);

  const price = typeof product.price === 'number' ? product.price : 0;
  const originalPrice =
    typeof product.originalPrice === 'number' ? product.originalPrice : undefined;
  const stockQuantity =
    typeof product.stockQuantity === 'number' ? product.stockQuantity : 0;

  const images = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
  const primaryImage = images[0] ?? '';
  const secondaryImage = images[1];
  const colors = Array.isArray(product.colors) ? product.colors.filter(Boolean) : [];

  const hasDiscount = Boolean(originalPrice && originalPrice > price);
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice! - price) / originalPrice!) * 100)
    : 0;

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] bg-[#F3F1EC] overflow-hidden mb-3.5">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <ResilientImage
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          {secondaryImage && (
            <ResilientImage
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-[#FAF9F6]/90 hover:bg-white text-[#141413] transition-colors"
        >
          <Heart
            className="w-4 h-4"
            strokeWidth={1.6}
            fill={wished ? '#141413' : 'none'}
          />
        </button>

        {/* Subtle single text indicator only for Sold Out or Discount */}
        {stockQuantity === 0 ? (
          <div className="absolute bottom-3 left-3 bg-[#141413] text-[#FAF9F6] px-2.5 py-1 text-[11px] uppercase tracking-wider font-medium">
            Out of Stock
          </div>
        ) : hasDiscount ? (
          <div className="absolute bottom-3 left-3 bg-[#FAF9F6]/95 text-[#141413] px-2.5 py-1 text-[11px] uppercase tracking-wider font-medium tabular-nums">
            -{discountPercent}%
          </div>
        ) : null}
      </div>

      {/* Unboxed Clean Metadata */}
      <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.08em] text-[#57534E] mb-1">
        <span className="truncate">{product.category}</span>
        <span className="font-mono text-[10px] shrink-0">{product.sku}</span>
      </div>

      <Link
        to={`/product/${product.id}`}
        className="text-[15px] font-medium text-[#141413] hover:text-[#8C7355] transition-colors leading-snug mb-1.5 line-clamp-1"
      >
        {product.name}
      </Link>

      <div className="flex items-center justify-between gap-3 mt-auto">
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-[15px] font-semibold text-[#141413]">${price.toFixed(2)}</span>
          {hasDiscount && (
            <span className="text-xs text-[#8C877E] line-through">${originalPrice!.toFixed(2)}</span>
          )}
        </div>

        {/* Color swatches preview */}
        <div className="flex items-center gap-1.5" aria-label="Available colors">
          {colors.slice(0, 3).map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="w-2.5 h-2.5 rounded-full border border-[#D4CFC4]"
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>
    </article>
  );
}