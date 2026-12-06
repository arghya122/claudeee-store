import React, { useState } from 'react';
import { Star, Truck } from 'lucide-react';
import { formatBDT, getDiscountPercent } from '../data/catalog';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onQuickAdd: (product: Product, size: string, color: string) => void;
  onOpenDetail: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onQuickAdd,
  onOpenDetail,
}) => {
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const activeColor = product.colors[selectedColorIdx]?.name ?? product.colors[0].name;

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Clean 3:4 Portrait Image Frame — NO nested <a> tags */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-sand-200">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          aria-label={`View details for ${product.title}`}
          className="block w-full h-full text-left focus-visible:outline-offset-[-2px]"
        >
          <img
            src={product.image}
            alt={product.alt}
            width={product.imageWidth}
            height={product.imageHeight}
            loading="lazy"
            className={`w-full h-full object-cover transition-all duration-500 ${
              hovered && product.detailImage ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
            }`}
          />
          {product.detailImage && (
            <img
              src={product.detailImage}
              alt={`${product.title} fabric texture detail`}
              width={product.imageWidth}
              height={product.imageHeight}
              loading="lazy"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                hovered ? 'opacity-100 scale-[1.04]' : 'opacity-0 scale-100'
              }`}
            />
          )}
        </button>

        {/* Top-left crisp badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 pointer-events-none">
          {discount > 0 && (
            <span className="px-2 py-0.5 text-[11px] font-bold tracking-wide bg-terracotta text-white rounded">
              -{discount}%
            </span>
          )}
          {product.freeDelivery && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-forest text-white rounded">
              <Truck className="w-3 h-3" aria-hidden="true" />
              Free Ship
            </span>
          )}
        </div>

        {/* Quick-Add Size Bar on Desktop Hover */}
        <div className="hidden sm:block absolute inset-x-2.5 bottom-2.5 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 transition-all duration-200">
          <div className="bg-white/95 backdrop-blur-sm rounded-md p-2 shadow-md border border-sand-200">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400 text-center mb-1.5">
              Quick Add Size
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1">
              {product.sizes.map((size) => {
                const oos = product.outOfStockSizes?.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={oos}
                    onClick={() => onQuickAdd(product, size, activeColor)}
                    className={`min-w-[30px] px-1.5 h-7 text-[11px] font-semibold rounded border transition-colors ${
                      oos
                        ? 'border-sand-200 text-ink-400/50 line-through cursor-not-allowed'
                        : 'border-sand-300 text-ink-900 hover:bg-ink-900 hover:text-white hover:border-ink-900'
                    }`}
                  >
                    {size.replace(' (', ' ').replace(')', '').split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Product Metadata */}
      <div className="pt-3 flex flex-col gap-1 flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px] text-ink-500">
          <span className="uppercase tracking-wider font-medium">
            {product.department} · {product.category}
          </span>
          <span className="inline-flex items-center gap-0.5 font-semibold text-ink-800">
            <Star className="w-3 h-3 fill-amber-500 text-amber-500" aria-hidden="true" />
            {product.rating.toFixed(1)}
            <span className="text-ink-400 font-normal">({product.reviewCount})</span>
          </span>
        </div>

        <h3 className="text-sm font-semibold text-ink-900 leading-snug">
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="text-left hover:underline underline-offset-2 line-clamp-1"
          >
            {product.title}
          </button>
        </h3>

        <div className="mt-0.5 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-bold text-ink-900">{formatBDT(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-ink-400 line-through">
                {formatBDT(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Color Swatches */}
          <div className="flex items-center gap-1" role="group" aria-label={`Colors for ${product.title}`}>
            {product.colors.map((c, i) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                aria-label={`Select color ${c.name}`}
                aria-pressed={selectedColorIdx === i}
                onClick={() => setSelectedColorIdx(i)}
                className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                  selectedColorIdx === i ? 'ring-1 ring-ink-900 ring-offset-1 scale-105' : 'border-black/15'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
};
