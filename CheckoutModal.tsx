import React, { useState } from 'react';
import { CheckCircle2, Loader2, Lock, PackageSearch, Truck, X } from 'lucide-react';
import { BD_DIVISIONS, FREE_DELIVERY_THRESHOLD, PROMO_CODES, formatBDT } from '../data/catalog';
import { api } from '../lib/api';
import { CartItem, DemoUser, Product, TrackedOrder } from '../types';

interface CheckoutModalProps {
  items: CartItem[];
  products: Product[];
  promoCode: string | null;
  user: DemoUser | null;
  onClose: () => void;
  onPlaceOrder: (order: TrackedOrder) => void;
  onTrackNewOrder: (orderId: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  items,
  products,
  promoCode,
  user,
  onClose,
  onPlaceOrder,
  onTrackNewOrder,
}) => {
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [division, setDivision] = useState(user?.city ?? 'Sylhet');
  const [address, setAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<TrackedOrder | null>(null);

  const enriched = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as (CartItem & { product: Product })[];

  const subtotal = enriched.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const activePromo = promoCode ? PROMO_CODES[promoCode] : undefined;
  const promoDiscount =
    activePromo && activePromo.type === 'percent' && subtotal >= activePromo.minOrder
      ? Math.round((subtotal * activePromo.value) / 100)
      : 0;
  const divInfo = BD_DIVISIONS.find((d) => d.name === division) ?? BD_DIVISIONS[0];
  const freeShip =
    subtotal >= FREE_DELIVERY_THRESHOLD ||
    enriched.some((i) => i.product.freeDelivery) ||
    (activePromo?.type === 'shipping' && subtotal >= activePromo.minOrder);
  const shippingFee = freeShip ? 0 : divInfo.shippingFee;
  const grandTotal = subtotal - promoDiscount + shippingFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const [{ order }] = await Promise.all([
        api.createOrder({
          customerName: name.trim(),
          phone: phone.trim(),
          city: division,
          address: address.trim(),
          promoCode,
          items,
        }),
        new Promise((resolve) => window.setTimeout(resolve, 650)),
      ]);
      setConfirmed(order);
      onPlaceOrder(order);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not place order. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
        className="relative bg-white w-full max-w-3xl h-full sm:h-auto sm:max-h-[92vh] sm:rounded-2xl shadow-2xl overflow-y-auto animate-fade-up"
      >
        <div className="sticky top-0 z-10 bg-white border-b border-sand-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-forest" aria-hidden="true" />
            <h2 id="checkout-title" className="font-display text-lg font-bold text-ink-900">
              {confirmed ? 'Order Confirmed' : 'Express Checkout'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="p-1.5 rounded-full hover:bg-sand-100"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {confirmed ? (
          <div className="p-8 sm:p-12 text-center space-y-4">
            <CheckCircle2 className="w-14 h-14 text-forest mx-auto" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest">
              Thank you, {confirmed.customerName}
            </p>
            <h3 className="font-display text-3xl font-bold text-ink-900">
              Order #{confirmed.orderId}
            </h3>
            <p className="text-sm text-ink-600 max-w-md mx-auto">
              Delivering to <strong>{confirmed.address}, {confirmed.city}</strong> via{' '}
              <strong>{confirmed.courier}</strong> ({confirmed.eta}). Payment:{' '}
              <strong>{confirmed.paymentMethod}</strong> · Total:{' '}
              <strong>{formatBDT(confirmed.total)}</strong>.
            </p>
            <p className="text-[11px] text-ink-400 bg-sand-100 inline-block px-3 py-1.5 rounded-full">
              Demo storefront confirmation — no real charge or shipment was created.
            </p>
            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onTrackNewOrder(confirmed.orderId)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-ink-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full"
              >
                <PackageSearch className="w-4 h-4" aria-hidden="true" />
                Track This Order
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 border border-sand-300 text-ink-900 text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-sand-100"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-7">
            <div className="md:col-span-7 space-y-5">
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  1. Delivery Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="co-name" className="block text-xs font-medium text-ink-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Urdho Dey"
                      className="w-full h-10 px-3 border border-sand-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="co-phone" className="block text-xs font-medium text-ink-700 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XX-XXXXXX"
                      className="w-full h-10 px-3 border border-sand-300 rounded-lg text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="co-div" className="block text-xs font-medium text-ink-700 mb-1">
                    Division / City *
                  </label>
                  <select
                    id="co-div"
                    value={division}
                    onChange={(e) => setDivision(e.target.value)}
                    className="w-full h-10 px-3 bg-white border border-sand-300 rounded-lg text-sm"
                  >
                    {BD_DIVISIONS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name} — {freeShip ? 'FREE' : formatBDT(d.shippingFee)} ({d.eta})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="co-addr" className="block text-xs font-medium text-ink-700 mb-1">
                    Street Address / Area *
                  </label>
                  <textarea
                    id="co-addr"
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House, Road, Area (e.g. Zindabazar, Sylhet)"
                    className="w-full p-3 border border-sand-300 rounded-lg text-sm resize-none"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink-500">
                  2. Payment Method
                </h3>
                <div className="p-3.5 rounded-xl border border-ink-900 bg-sand-50 ring-1 ring-ink-900 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-white border border-sand-200 flex items-center justify-center shrink-0">
                      <Truck className="w-4 h-4 text-ink-900" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-bold text-ink-900">Cash on Delivery (COD)</p>
                      <p className="text-[11px] text-ink-500">
                        Pay in cash when your parcel arrives · inspect before paying
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-forest shrink-0" aria-hidden="true" />
                </div>
                <p className="text-[11px] text-ink-400">
                  Order saved directly to our server. Pay cash when delivered.
                </p>
              </div>
              {submitError && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {submitError}
                </p>
              )}
            </div>

            {/* Right: Order Summary */}
            <div className="md:col-span-5 bg-sand-50 border border-sand-200 rounded-xl p-4 h-fit space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-500">
                Order Summary ({enriched.reduce((s, i) => s + i.quantity, 0)})
              </h3>
              <ul className="divide-y divide-sand-200 max-h-52 overflow-y-auto pr-1">
                {enriched.map((i) => (
                  <li key={`${i.productId}-${i.size}-${i.color}`} className="py-2.5 flex gap-2.5 text-xs">
                    <img
                      src={i.product.image}
                      alt={i.product.alt}
                      width={44}
                      height={58}
                      className="w-11 h-14 object-cover rounded bg-sand-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-ink-900 truncate">{i.product.title}</p>
                      <p className="text-ink-500">
                        {i.size} · ×{i.quantity}
                      </p>
                    </div>
                    <span className="font-bold shrink-0">{formatBDT(i.product.price * i.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="space-y-1.5 pt-2 border-t border-sand-200 text-xs">
                <div className="flex justify-between text-ink-600">
                  <span>Subtotal</span>
                  <span>{formatBDT(subtotal)}</span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-forest font-medium">
                    <span>Promo ({promoCode})</span>
                    <span>−{formatBDT(promoDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-ink-600">
                  <span>Delivery ({division})</span>
                  <span className={freeShip ? 'text-forest font-semibold' : ''}>
                    {freeShip ? 'FREE' : formatBDT(shippingFee)}
                  </span>
                </div>
                <div className="pt-2 border-t border-sand-300 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-ink-900">Total Payable</span>
                  <span className="font-display text-xl font-bold text-ink-900">
                    {formatBDT(grandTotal)}
                  </span>
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-ink-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-ink-700 transition-colors disabled:opacity-70 inline-flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Processing Order...
                  </>
                ) : (
                  <>Confirm COD Order · {formatBDT(grandTotal)}</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
