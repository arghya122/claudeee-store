import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, SlidersHorizontal, X } from 'lucide-react';
import { formatBDT } from '../data/catalog';
import { Category, FilterState, Product, SortOption } from '../types';
import { ProductCard } from './ProductCard';

interface ShopCatalogProps {
  products: Product[];
  filters: FilterState;
  onChangeFilters: (next: FilterState) => void;
  onResetFilters: () => void;
  onBackHome: () => void;
  onQuickAdd: (product: Product, size: string, color: string) => void;
  onOpenDetail: (product: Product) => void;
}

const ALL_CATEGORIES: Category[] = ['Hoodie', 'Jacket'];
const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '5–6Y', '7–8Y', '9–10Y', '11–12Y'];

export const ShopCatalog: React.FC<ShopCatalogProps> = ({
  products,
  filters,
  onChangeFilters,
  onResetFilters,
  onBackHome,
  onQuickAdd,
  onOpenDetail,
}) => {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const filterSig = JSON.stringify(filters);
  useEffect(() => {
    setIsFetching(true);
    const t = window.setTimeout(() => setIsFetching(false), 440);
    return () => window.clearTimeout(t);
  }, [filterSig]);

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q) {
        const hay = `${p.title} ${p.subtitle} ${p.department} ${p.category} ${p.fabric} ${p.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.categories.length > 0 && !filters.categories.includes(p.category)) return false;
      if (filters.sizes.length > 0 && !filters.sizes.some((s) => p.sizes.includes(s))) return false;
      if (p.price > filters.maxPrice) return false;
      if (filters.onlyFreeDelivery && !p.freeDelivery) return false;
      return true;
    });

    const sorted = [...list];
    switch (filters.sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'discount':
        sorted.sort(
          (a, b) =>
            (b.originalPrice - b.price) / b.originalPrice -
            (a.originalPrice - a.price) / a.originalPrice,
        );
        break;
      default:
        break;
    }
    return sorted;
  }, [products, filters]);

  const toggleSize = (sz: string) =>
    filters.sizes.includes(sz)
      ? filters.sizes.filter((x) => x !== sz)
      : [...filters.sizes, sz];

  const activeChips: { label: string; remove: () => void }[] = [];
  if (filters.query.trim()) {
    activeChips.push({
      label: `Search: "${filters.query.trim()}"`,
      remove: () => onChangeFilters({ ...filters, query: '' }),
    });
  }
  filters.categories.forEach((c) =>
    activeChips.push({
      label: `${c}s`,
      remove: () =>
        onChangeFilters({ ...filters, categories: filters.categories.filter((x) => x !== c) }),
    }),
  );
  filters.sizes.forEach((s) =>
    activeChips.push({
      label: `Size ${s}`,
      remove: () => onChangeFilters({ ...filters, sizes: filters.sizes.filter((x) => x !== s) }),
    }),
  );
  if (filters.onlyFreeDelivery) {
    activeChips.push({
      label: 'Free Delivery',
      remove: () => onChangeFilters({ ...filters, onlyFreeDelivery: false }),
    });
  }
  if (filters.maxPrice < 3500) {
    activeChips.push({
      label: `Under ${formatBDT(filters.maxPrice)}`,
      remove: () => onChangeFilters({ ...filters, maxPrice: 3500 }),
    });
  }

  const pageTitle =
    filters.categories.length === 1
      ? `${filters.categories[0]}s`
      : filters.onlyFreeDelivery
        ? 'Free Delivery'
        : filters.query.trim()
          ? `Search: “${filters.query.trim()}”`
          : 'All Products';

  const FilterPanel = (
    <div className="space-y-5 text-sm">
      {/* Simple Clothing Type List */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-2">
          Category
        </h3>
        <button
          type="button"
          onClick={() => onChangeFilters({ ...filters, categories: [], onlyFreeDelivery: false })}
          className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
            filters.categories.length === 0
              ? 'bg-ink-900 text-white font-semibold'
              : 'text-ink-700 hover:bg-sand-100'
          }`}
        >
          All ({products.length})
        </button>
        {ALL_CATEGORIES.map((cat) => {
          const active = filters.categories.includes(cat);
          const count = products.filter((p) => p.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() =>
                onChangeFilters({
                  ...filters,
                  categories: active ? [] : [cat],
                })
              }
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                active ? 'bg-ink-900 text-white font-semibold' : 'text-ink-700 hover:bg-sand-100'
              }`}
            >
              {cat}s ({count})
            </button>
          );
        })}
      </div>

      {/* Size Buttons */}
      <div className="space-y-2 pt-4 border-t border-sand-200">
        <h3 className="text-xs font-semibold text-ink-500 uppercase tracking-wider">Size</h3>
        <div className="flex flex-wrap gap-1.5">
          {ALL_SIZES.map((sz) => {
            const active = filters.sizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeFilters({ ...filters, sizes: toggleSize(sz) })}
                className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors ${
                  active
                    ? 'bg-ink-900 text-white border-ink-900'
                    : 'bg-white text-ink-700 border-sand-300 hover:border-ink-900'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Max Price Slider */}
      <div className="space-y-2 pt-4 border-t border-sand-200">
        <div className="flex items-center justify-between">
          <label
            htmlFor="price-filter-range"
            className="text-xs font-semibold text-ink-500 uppercase tracking-wider"
          >
            Max Price
          </label>
          <span className="text-xs font-bold text-ink-900">{formatBDT(filters.maxPrice)}</span>
        </div>
        <input
          id="price-filter-range"
          type="range"
          min={700}
          max={3500}
          step={100}
          value={filters.maxPrice}
          onChange={(e) => onChangeFilters({ ...filters, maxPrice: Number(e.target.value) })}
          className="w-full claudeee-range"
        />
      </div>

      {activeChips.length > 0 && (
        <button
          type="button"
          onClick={onResetFilters}
          className="w-full py-2 text-xs font-semibold border border-sand-300 text-ink-700 rounded-lg hover:border-ink-900 hover:text-ink-900 transition-colors"
        >
          Reset Filters
        </button>
      )}
    </div>
  );

  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 min-h-[70vh]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-sand-200">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-ink-900 mb-2"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Home
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink-900 tracking-tight">
            {pageTitle}
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            Showing <strong className="text-ink-900">{filtered.length}</strong> of {products.length}{' '}
            items
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 h-10 px-4 border border-sand-300 rounded-full text-xs font-semibold text-ink-900 hover:border-ink-900"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Filters{activeChips.length > 0 ? ` (${activeChips.length})` : ''}
          </button>
          <label htmlFor="shop-sort" className="sr-only">
            Sort products
          </label>
          <select
            id="shop-sort"
            value={filters.sort}
            onChange={(e) => onChangeFilters({ ...filters, sort: e.target.value as SortOption })}
            className="h-10 px-4 bg-white border border-sand-300 rounded-full text-xs font-semibold text-ink-900"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="pt-4 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.remove}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-ink-900 text-white text-xs font-medium rounded-full hover:bg-ink-700 transition-colors"
            >
              <span>{chip.label}</span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs text-ink-500 hover:text-ink-900 underline ml-1"
          >
            Reset all
          </button>
        </div>
      )}

      <div className="pt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <aside aria-label="Product filters" className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24">{FilterPanel}</div>
        </aside>

        <div className="lg:col-span-9">
          {isFetching ? (
            <div
              className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10"
              aria-label="Loading filtered styles"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-3">
                  <div className="aspect-[3/4] rounded-xl bg-sand-200" />
                  <div className="h-3.5 w-4/5 rounded bg-sand-200" />
                  <div className="h-3 w-2/5 rounded bg-sand-100" />
                </div>
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 animate-fade-up">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickAdd={onQuickAdd}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          ) : (
            <div className="py-20 text-center bg-sand-50 rounded-2xl border border-sand-200 px-6">
              <p className="font-display text-xl font-bold text-ink-900">
                No items match these filters
              </p>
              <p className="text-sm text-ink-500 mt-1.5">
                Try clearing a filter or adjusting the max price.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-5 px-6 py-2.5 bg-ink-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-ink-700"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-[80%] max-w-xs bg-white h-full flex flex-col shadow-2xl animate-slide-left">
            <div className="h-14 px-5 border-b border-sand-200 flex items-center justify-between">
              <h2 className="font-display font-bold text-ink-900">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 rounded-full hover:bg-sand-100"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{FilterPanel}</div>
            <div className="p-4 border-t border-sand-200">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-2.5 bg-ink-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full"
              >
                Show {filtered.length} Items
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
};
