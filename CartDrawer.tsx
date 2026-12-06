import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { FREE_DELIVERY_THRESHOLD, PROMO_CODES, formatBDT } from '../data/catalog';
import { api } from '../lib/api';
import { CartItem, Product } from '../types';

interface CartDrawerProps {
  items: CartItem[];
  products: Product[];
  promoCode: string | null;
  onApplyPromo: (code: string | null) => void;
  onUpdateQty: (idx: number, delta: number) => void;
  onRemove: (idx: number) => void;
  onClose: () => void;
  onCheckout: () => void;
  onContinueShopping: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  items,
  products,
  promoCode,
  onApplyPromo,
  onUpdateQty,
  onRemove,
  onClose,
  onCheckout,
  onContinueShopping,
}) => {
  const [codeInput, setCodeInput] = useState('');
  const [codeMsg, setCodeMsg] = useState<string | null>(null);

  const enriched = items
    .map((item, idx) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product, idx } : null;
    })
    .filter(Boolean) as (CartItem & { product: Product; idx: number })[];

  const subtotal = enriched.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const mrpTotal = enriched.reduce((sum, i) => sum + i.product.originalPrice * i.quantity, 0);
  const itemSavings = Math.max(0, mrpTotal - subtotal);

  const activePromo = promoCode ? PROMO_CODES[promoCode] : undefined;
  const promoDiscount =
    activePromo && activePromo.type === 'percent' && subtotal >= activePromo.minOrder
      ? Math.round((subtotal * activePromo.value) / 100)
      : 0;

  const hasFreeShipItem = enriched.some((i) => i.product.freeDelivery);
  const freeShipUnlocked =
    subtotal >= FREE_DELIVERY_THRESHOLD ||
    hasFreeShipItem ||
    (activePromo?.type === 'shipping' && subtotal >= activePromo.minOrder);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const handlePromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const key = codeInput.trim();
    if (!key) return;
    try {
      const res = await api.validatePromo(key, subtotal);
      onApplyPromo(res.code);
      setCodeMsg(`Applied: ${res.label}`);
      setCodeInput('');
    } catch (err) {
      setCodeMsg(
        err instanceof Error ? err.message : 'Invalid code. Try WINTER10, CLAUDEEE5, or FREESHIP.',
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl animate-slide-right"
      >
        {/* Header */}
        <div className="h-16 px-5 border-b border-sand-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-ink-900" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-ink-900">
              Your Bag ({enriched.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 -mr-2 rounded-full hover:bg-sand-100 text-ink-700"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {enriched.length > 0 && (
          <div className="px-5 py-3 bg-sand-50 border-b border-sand-200 text-xs">
            <div className="flex items-center gap-2 text-ink-800 mb-1.5">
              <Truck className={`w-4 h-4 shrink-0 ${freeShipUnlocked ? 'text-forest' : 'text-ink-500'}`} aria-hidden="true" />
              {freeShipUnlocked ? (
                <span className="font-semibold text-forest">
                  You&rsquo;ve unlocked FREE nationwide delivery!
                </span>
              ) : (
                <span>
                  Add <strong>{formatBDT(remaining)}</strong> more for{' '}
                  <strong className="text-forest">Free Delivery</strong>
                </span>
              )}
            </div>
            <div className="h-1.5 bg-sand-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  freeShipUnlocked ? 'bg-forest' : 'bg-ink-900'
                }`}
                style={{ width: `${freeShipUnlocked ? 100 : progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {enriched.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-16 h-16 rounded-full bg-sand-100 flex items-center justify-center text-ink-400">
                <ShoppingBag className="w-7 h-7" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold text-ink-900">Your bag is empty</h3>
              <p className="text-sm text-ink-500 max-w-xs">
                Explore our Winter 2026–27 heavyweight hoodies, puffers, and everyday cotton staples.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onContinueShopping();
                }}
                className="mt-2 px-6 py-3 bg-ink-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full"
              >
                Explore Winter Drop
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-sand-200">
              {enriched.map((item) => (
                <li key={`${item.productId}-${item.size}-${item.color}`} className="py-4 flex gap-3.5">
                  <img
                    src={item.product.image}
                    alt={item.product.alt}
                    width={76}
                    height={101}
                    className="w-[76px] h-[101px] object-cover rounded-lg bg-sand-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-ink-900 leading-snug line-clamp-2">
                          {item.product.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemove(item.idx)}
                          aria-label={`Remove ${item.product.title}`}
                          className="p-1 text-ink-400 hover:text-terracotta shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-xs text-ink-500 mt-0.5">
                        {item.color} · Size <strong>{item.size}</strong>
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-sand-300 rounded-full h-8 px-1">
                        <button
                          type="button"
                          aria-label="Decrease item quantity"
                          onClick={() => onUpdateQty(item.idx, -1)}
                          className="w-6 h-6 rounded-full hover:bg-sand-100 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase item quantity"
                          onClick={() => onUpdateQty(item.idx, 1)}
                          className="w-6 h-6 rounded-full hover:bg-sand-100 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-ink-900">
                          {formatBDT(item.product.price * item.quantity)}
                        </p>
                        {item.product.originalPrice > item.product.price && (
                          <p className="text-[11px] text-ink-400 line-through">
                            {formatBDT(item.product.originalPrice * item.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Promo & Summary Footer */}
        {enriched.length > 0 && (
          <div className="border-t border-sand-200 p-5 bg-sand-50/90 space-y-4">
            <form onSubmit={handlePromoSubmit} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag
                    className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => {
                      setCodeInput(e.target.value);
                      setCodeMsg(null);
                    }}
                    placeholder="Promo code (e.g. WINTER10)"
                    className="w-full h-9 pl-8 pr-3 bg-white border border-sand-300 rounded-lg text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 h-9 bg-ink-900 text-white text-xs font-semibold rounded-lg hover:bg-ink-700"
                >
                  Apply
                </button>
              </div>
              {promoCode && (
                <div className="flex items-center justify-between text-[11px] text-forest font-semibold">
                  <span>✓ {promoCode} applied ({PROMO_CODES[promoCode]?.label})</span>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyPromo(null);
                      setCodeMsg(null);
                    }}
                    className="text-ink-500 underline"
                  >
                    Remove
                  </button>
                </div>
              )}
              {codeMsg && !promoCode && <p className="text-[11px] text-terracotta">{codeMsg}</p>}
            </form>

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-ink-600">
                <span>Subtotal</span>
                <span className="font-semibold text-ink-900">{formatBDT(subtotal)}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-forest font-medium">
                  <span>Promo ({promoCode})</span>
                  <span>−{formatBDT(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-600">
                <span>Estimated Delivery</span>
                <span className={freeShipUnlocked ? 'text-forest font-semibold' : ''}>
                  {freeShipUnlocked ? 'FREE' : 'Calculated at checkout'}
                </span>
              </div>
              <div className="pt-2 border-t border-sand-200 flex justify-between items-baseline">
                <span className="text-sm font-bold text-ink-900">Estimated Total</span>
                <span className="font-display text-xl font-bold text-ink-900">
                  {formatBDT(subtotal - promoDiscount)}
                </span>
              </div>
              {itemSavings + promoDiscount > 0 && (
                <p className="text-[11px] text-forest font-medium text-right">
                  Total savings: {formatBDT(itemSavings + promoDiscount)}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 bg-ink-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-2 hover:bg-ink-700 transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
