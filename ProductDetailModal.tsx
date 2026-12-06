import React, { useEffect, useState } from 'react';
import {
  Check,
  RefreshCw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { BD_DIVISIONS, SIZE_CHARTS, formatBDT, getDiscountPercent } from '../data/catalog';
import { Product, ProductReview } from '../types';

interface ProductDetailModalProps {
  product: Product;
  related: Product[];
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  onBuyNow: (product: Product, size: string, color: string, quantity: number) => void;
  onAddReview: (productId: string, review: ProductReview) => void;
  onSelectRelated: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  related,
  onClose,
  onAddToCart,
  onBuyNow,
  onAddReview,
  onSelectRelated,
}) => {
  const gallery = [product.image, product.detailImage].filter(Boolean);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);
  const [selectedColor, setSelectedColor] = useState(product.colors[0].name);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.find((s) => !product.outOfStockSizes?.includes(s)) ?? product.sizes[0],
  );
  const [qty, setQty] = useState(1);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [unitMetric, setUnitMetric] = useState(false);
  const [city, setCity] = useState('Sylhet');
  const [activeTab, setActiveTab] = useState<'details' | 'care' | 'reviews'>('details');
  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('Sylhet');
  const [revRating, setRevRating] = useState(5);
  const [revText, setRevText] = useState('');

  useEffect(() => {
    setActiveImgIdx(0);
    setSelectedColor(product.colors[0].name);
    setSelectedSize(
      product.sizes.find((s) => !product.outOfStockSizes?.includes(s)) ?? product.sizes[0],
    );
    setQty(1);
    setShowSizeChart(false);
  }, [product]);

  // Inject clean, valid schema.org/Product JSON-LD (zero double-escaped HTML entities!)
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'claudeee-product-jsonld';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      sku: product.sku,
      image: `https://claudeee.com${product.image}`,
      description: product.description,
      brand: { '@type': 'Brand', name: 'claudeee' },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating.toFixed(1),
        reviewCount: product.reviewCount,
      },
      offers: {
        '@type': 'Offer',
        url: `https://claudeee.com/?product=${product.slug}`,
        priceCurrency: 'BDT',
        price: product.price,
        priceValidUntil: '2027-03-31',
        itemCondition: 'https://schema.org/NewCondition',
        availability: 'https://schema.org/InStock',
        seller: { '@type': 'Organization', name: 'claudeee' },
      },
    });
    document.head.appendChild(script);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      script.remove();
      document.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const cityInfo = BD_DIVISIONS.find((d) => d.name === city) ?? BD_DIVISIONS[0];
  const chartRows = product.department === 'Kids' ? SIZE_CHARTS.kids : SIZE_CHARTS.adult;

  const toCm = (inchStr: string) => {
    const n = parseFloat(inchStr.replace('"', ''));
    return Number.isNaN(n) ? inchStr : `${Math.round(n * 2.54)} cm`;
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revText.trim()) return;
    onAddReview(product.id, {
      id: `rev-${Date.now()}`,
      author: revName.trim(),
      city: revCity,
      rating: revRating,
      date: 'Just now',
      sizeBought: selectedSize,
      comment: revText.trim(),
      verified: false,
    });
    setRevName('');
    setRevText('');
    setRevRating(5);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 md:p-6">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-title"
        className="relative bg-white w-full max-w-5xl h-full sm:h-auto sm:max-h-[92vh] sm:rounded-2xl shadow-2xl overflow-y-auto animate-fade-up"
      >
        {/* Sticky Close Header */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-sand-200 px-5 py-3 flex items-center justify-between text-xs text-ink-500">
          <span className="truncate">
            {product.department} / {product.category} / <strong className="text-ink-900">{product.sku}</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="p-1.5 -mr-1 rounded-full hover:bg-sand-100 text-ink-800"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-10">
          {/* Left: Gallery + Interactive Zoom */}
          <div className="md:col-span-6 space-y-3">
            <div
              className="relative aspect-[3/4] rounded-xl overflow-hidden bg-sand-200 cursor-zoom-in"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setZoomPos({
                  x: ((e.clientX - rect.left) / rect.width) * 100,
                  y: ((e.clientY - rect.top) / rect.height) * 100,
                });
              }}
              onMouseLeave={() => setZoomPos(null)}
            >
              <img
                src={gallery[activeImgIdx]}
                alt={activeImgIdx === 0 ? product.alt : `${product.title} close-up fabric detail`}
                width={product.imageWidth}
                height={product.imageHeight}
                className="w-full h-full object-cover transition-transform duration-150"
                style={
                  zoomPos
                    ? {
                        transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                        transform: 'scale(1.65)',
                      }
                    : undefined
                }
              />
              {discount > 0 && (
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-terracotta text-white text-xs font-bold rounded">
                  SAVE {discount}%
                </span>
              )}
              <span className="hidden sm:block absolute bottom-3 right-3 px-2.5 py-1 bg-black/55 text-white text-[10px] font-medium rounded-full pointer-events-none">
                Hover to inspect fabric
              </span>
            </div>

            {gallery.length > 1 && (
              <div className="flex items-center gap-2.5">
                {gallery.map((src, idx) => (
                  <button
                    key={src + idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    aria-label={idx === 0 ? 'Show full garment photo' : 'Show close-up fabric detail'}
                    className={`w-20 aspect-[3/4] rounded-lg overflow-hidden border-2 transition-colors bg-sand-200 ${
                      activeImgIdx === idx ? 'border-ink-900' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      width={80}
                      height={107}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Purchase Controls & Details */}
          <div className="md:col-span-6 flex flex-col gap-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-ink-500 mb-1.5">
                <span className="font-semibold uppercase tracking-wider text-ink-700">
                  {product.category}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-ink-900">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount} reviews)</span>
                {product.stockCount <= 15 && (
                  <span className="ml-auto text-terracotta font-semibold">
                    Only {product.stockCount} left
                  </span>
                )}
              </div>

              <h2 id="pdp-title" className="font-display text-2xl sm:text-3xl font-bold text-ink-900 leading-tight">
                {product.title}
              </h2>
              <p className="text-sm text-ink-500 mt-1">{product.subtitle}</p>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-display text-3xl font-bold text-ink-900">
                  {formatBDT(product.price)}
                </span>
                {product.originalPrice > product.price && (
                  <>
                    <span className="text-base text-ink-400 line-through">
                      {formatBDT(product.originalPrice)}
                    </span>
                    <span className="text-xs font-semibold text-forest bg-forest-light px-2 py-0.5 rounded">
                      You save {formatBDT(product.originalPrice - product.price)}
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-ink-400 mt-1">Inclusive of VAT · Extra 10% off with code WINTER10</p>
            </div>

            {/* Color Picker */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-600 mb-2">
                Color: <span className="text-ink-900 normal-case font-bold">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={`Choose color ${c.name}`}
                    aria-pressed={selectedColor === c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-8 h-8 rounded-full border flex items-center justify-center transition-transform ${
                      selectedColor === c.name
                        ? 'ring-2 ring-ink-900 ring-offset-2 scale-105'
                        : 'border-black/20 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {selectedColor === c.name && (
                      <Check
                        className={`w-3.5 h-3.5 ${
                          ['#F4F1EA', '#F3EFE7', '#ECE6DB', '#ECE5D5', '#F0EBE1', '#DDD6C9'].includes(c.hex)
                            ? 'text-ink-900'
                            : 'text-white'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Picker + Size Chart Toggle */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-600">
                  Size: <span className="text-ink-900 font-bold">{selectedSize}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setShowSizeChart((s) => !s)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-ink-800 underline underline-offset-2 hover:text-terracotta"
                >
                  <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                  {showSizeChart ? 'Hide Size Chart' : 'Size Chart'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const oos = product.outOfStockSizes?.includes(size);
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={oos}
                      aria-pressed={active}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[48px] px-3 h-10 text-xs font-semibold rounded-lg border transition-colors ${
                        oos
                          ? 'bg-sand-100 text-ink-400 border-sand-200 line-through cursor-not-allowed'
                          : active
                            ? 'bg-ink-900 text-white border-ink-900'
                            : 'bg-white text-ink-900 border-sand-300 hover:border-ink-900'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {showSizeChart && (
                <div className="mt-3 p-3.5 rounded-xl bg-sand-50 border border-sand-300 text-xs animate-fade-up">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-ink-900">
                      Garment Measurements ({unitMetric ? 'cm' : 'inches'})
                    </span>
                    <button
                      type="button"
                      onClick={() => setUnitMetric((u) => !u)}
                      className="px-2 py-0.5 rounded bg-white border border-sand-300 font-semibold text-[11px]"
                    >
                      Switch to {unitMetric ? 'in' : 'cm'}
                    </button>
                  </div>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-sand-300 text-ink-500">
                        <th className="py-1.5">Size</th>
                        <th className="py-1.5">Chest</th>
                        <th className="py-1.5">Length</th>
                        <th className="py-1.5">Shoulder</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand-200">
                      {chartRows.map((row) => (
                        <tr key={row.size}>
                          <td className="py-1.5 font-semibold text-ink-900">{row.size}</td>
                          <td className="py-1.5">{unitMetric ? toCm(row.chest) : row.chest}</td>
                          <td className="py-1.5">{unitMetric ? toCm(row.length) : row.length}</td>
                          <td className="py-1.5">{unitMetric ? toCm(row.shoulder) : row.shoulder}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Qty + Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className="inline-flex items-center border border-sand-300 rounded-full h-12 px-1">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-full hover:bg-sand-100 font-semibold"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  className="w-9 h-9 rounded-full hover:bg-sand-100 font-semibold"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart(product, selectedSize, selectedColor, qty)}
                className="flex-1 min-w-[150px] h-12 px-5 bg-ink-900 text-white text-xs sm:text-sm font-semibold rounded-full inline-flex items-center justify-center gap-2 hover:bg-ink-700 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                Add to Bag
              </button>
            </div>

            <button
              type="button"
              onClick={() => onBuyNow(product, selectedSize, selectedColor, qty)}
              className="w-full h-11 border border-ink-900 text-ink-900 text-xs font-semibold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-1.5 hover:bg-sand-100 transition-colors"
            >
              <Zap className="w-3.5 h-3.5 text-terracotta" aria-hidden="true" />
              Buy Now · Cash on Delivery
            </button>

            {/* Delivery Estimator */}
            <div className="p-3.5 rounded-xl bg-sand-50 border border-sand-200 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink-900">
                  <Truck className="w-4 h-4 text-forest" aria-hidden="true" />
                  Delivery to:
                </span>
                <label htmlFor="pdp-city" className="sr-only">
                  Select delivery division
                </label>
                <select
                  id="pdp-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="bg-white border border-sand-300 rounded-md px-2 py-1 text-xs font-semibold"
                >
                  {BD_DIVISIONS.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-ink-600">
                Estimated arrival in <strong>{cityInfo.eta}</strong> ·{' '}
                {product.freeDelivery || product.price * qty >= 2000 ? (
                  <span className="text-forest font-semibold">FREE shipping qualified</span>
                ) : (
                  <span>Standard fee {formatBDT(cityInfo.shippingFee)} (Free over ৳2,000)</span>
                )}
              </p>
              <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-500">
                <span className="inline-flex items-center gap-1">
                  <RefreshCw className="w-3 h-3" aria-hidden="true" /> 7-day easy size exchange
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" aria-hidden="true" /> Check before paying (COD)
                </span>
              </div>
            </div>

            {/* Info Tabs */}
            <div className="pt-2 border-t border-sand-200">
              <div className="flex gap-5 border-b border-sand-200 text-xs font-semibold uppercase tracking-wider">
                {(['details', 'care', 'reviews'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`pb-2.5 border-b-2 transition-colors ${
                      activeTab === tab
                        ? 'border-ink-900 text-ink-900'
                        : 'border-transparent text-ink-400 hover:text-ink-800'
                    }`}
                  >
                    {tab === 'reviews' ? `Reviews (${product.reviews.length})` : tab}
                  </button>
                ))}
              </div>

              {activeTab === 'details' && (
                <div className="pt-3.5 space-y-2.5 text-sm text-ink-700 leading-relaxed">
                  <p>{product.description}</p>
                  <ul className="text-xs space-y-1 text-ink-600 pt-1">
                    <li>
                      <strong className="text-ink-900">Fabric:</strong> {product.fabric}
                    </li>
                    <li>
                      <strong className="text-ink-900">Fit:</strong> {product.fit}
                    </li>
                  </ul>
                </div>
              )}

              {activeTab === 'care' && (
                <ul className="pt-3.5 space-y-1.5 text-sm text-ink-700 list-disc pl-5">
                  {product.care.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              )}

              {activeTab === 'reviews' && (
                <div className="pt-3.5 space-y-4">
                  {product.reviews.map((r) => (
                    <div key={r.id} className="pb-3 border-b border-sand-200 last:border-0 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-ink-900">
                          {r.author}{' '}
                          <span className="font-normal text-ink-400">· {r.city}</span>
                        </span>
                        <span className="text-ink-400">{r.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-amber-500 tracking-tight" aria-label={`${r.rating} out of 5 stars`}>
                          {'★'.repeat(r.rating)}
                          {'☆'.repeat(5 - r.rating)}
                        </span>
                        <span className="text-ink-400">Size {r.sizeBought}</span>
                        {r.verified && (
                          <span className="text-forest font-medium">✓ Verified</span>
                        )}
                      </div>
                      <p className="text-ink-700 leading-relaxed pt-0.5">{r.comment}</p>
                    </div>
                  ))}

                  <form onSubmit={submitReview} className="p-3 bg-sand-50 rounded-lg space-y-2.5 text-xs">
                    <p className="font-semibold text-ink-900">Write a Review</p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={revName}
                        onChange={(e) => setRevName(e.target.value)}
                        placeholder="Your name"
                        className="h-9 px-2.5 bg-white border border-sand-300 rounded"
                      />
                      <select
                        value={revCity}
                        onChange={(e) => setRevCity(e.target.value)}
                        className="h-9 px-2 bg-white border border-sand-300 rounded"
                      >
                        {BD_DIVISIONS.map((d) => (
                          <option key={d.name} value={d.name}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRevRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className={`text-base ${star <= revRating ? 'text-amber-500' : 'text-sand-400'}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                    <textarea
                      required
                      rows={2}
                      value={revText}
                      onChange={(e) => setRevText(e.target.value)}
                      placeholder="How was the fit and fabric weight?"
                      className="w-full p-2.5 bg-white border border-sand-300 rounded resize-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-ink-900 text-white font-semibold rounded-full"
                    >
                      Post Review
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="px-5 sm:px-8 pb-8 pt-6 border-t border-sand-200 bg-sand-50/70">
            <h3 className="font-display text-lg font-bold text-ink-900 mb-4">Pairs Well With</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectRelated(item)}
                  className="group text-left"
                >
                  <div className="aspect-[3/4] rounded-lg overflow-hidden bg-sand-200">
                    <img
                      src={item.image}
                      alt={item.alt}
                      width={item.imageWidth}
                      height={item.imageHeight}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-ink-900 truncate">{item.title}</p>
                  <p className="text-xs font-bold text-ink-700">{formatBDT(item.price)}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
