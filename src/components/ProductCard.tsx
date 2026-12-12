import React, { useState } from 'react';
import { Minus, Plus, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { formatCad } from '../services/storage';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group bg-[#FBF7F0] border border-[#E8DCC8] rounded-3xl overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      <div className="aspect-[4/3] bg-[#EFE6D8] relative overflow-hidden">
        {!imgError && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F7F1E6] to-[#E8DCC8]">
            <Sparkles className="w-6 h-6 text-[#6B5B4A] mb-2" strokeWidth={1.5} />
            <span className="font-display text-sm text-[#4A3F33]">{product.name}</span>
          </div>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-2">
          <p className="text-xs text-[#6B5B4A]">
            {product.texture} · {product.sizeMl} ml / {product.sizeOz ?? 4} oz
          </p>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-medium text-[#4A3F33]">
              {product.name}
            </h3>
            <span className="text-sm font-semibold text-[#4A3F33] tabular-nums shrink-0">
              {formatCad(product.priceCad)}
            </span>
          </div>
          <p className="text-sm text-[#6B5B4A] leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <div className="inline-flex items-center rounded-full border border-[#D8CBB8] bg-[#F7F1E6]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-9 h-9 inline-flex items-center justify-center text-[#4A3F33] hover:bg-[#EFE6D8] rounded-l-full transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-7 text-center text-sm font-medium tabular-nums text-[#4A3F33]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="w-9 h-9 inline-flex items-center justify-center text-[#4A3F33] hover:bg-[#EFE6D8] rounded-r-full transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => onAddToCart(product, quantity)}
            className="flex-1 py-2.5 px-4 rounded-full bg-[#5B705D] hover:bg-[#4C5F4E] disabled:bg-[#D8CBB8] disabled:text-[#6B5B4A] text-[#FBF7F0] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            {product.inStock ? 'Add to Cart' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  );
};
