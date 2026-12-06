import React, { useCallback, useEffect, useState } from 'react';
import { Check, Loader2, Package, PackageSearch, Search, Truck, X } from 'lucide-react';
import { formatBDT } from '../data/catalog';
import { api } from '../lib/api';
import { TrackedOrder } from '../types';

interface TrackOrderModalProps {
  orders: TrackedOrder[];
  initialOrderId?: string;
  onClose: () => void;
}

const STEPS = ['Order Confirmed', 'Packed at Dhaka Hub', 'In Transit', 'Delivered'];

export const TrackOrderModal: React.FC<TrackOrderModalProps> = ({
  orders,
  initialOrderId = '',
  onClose,
}) => {
  const defaultId = initialOrderId || orders[0]?.orderId || 'CLD-26-1042';
  const [query, setQuery] = useState(defaultId);
  const [searchedId, setSearchedId] = useState(defaultId);
  const [match, setMatch] = useState<TrackedOrder | null>(
    () => orders.find((o) => o.orderId.toUpperCase() === defaultId.toUpperCase()) ?? null,
  );
  const [lookingUp, setLookingUp] = useState(false);

  const runLookup = useCallback(async (id: string) => {
    const clean = id.trim().toUpperCase();
    if (!clean) return;
    setLookingUp(true);
    setSearchedId(clean);
    try {
      const [{ order }] = await Promise.all([
        api.trackOrder(clean),
        new Promise((resolve) => window.setTimeout(resolve, 420)),
      ]);
      setMatch(order);
    } catch {
      setMatch(null);
    } finally {
      setLookingUp(false);
    }
  }, []);

  useEffect(() => {
    void runLookup(defaultId);
  }, [defaultId, runLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runLookup(query);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="track-modal-title"
        className="relative bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-7 animate-fade-up"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-sand-200">
          <div className="flex items-center gap-2.5">
            <PackageSearch className="w-5 h-5 text-ink-900" aria-hidden="true" />
            <h2 id="track-modal-title" className="font-display text-xl font-bold text-ink-900">
              Track Your Order
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order tracker"
            className="p-1.5 rounded-full hover:bg-sand-100"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
          <label htmlFor="track-order-input" className="sr-only">
            Order ID
          </label>
          <input
            id="track-order-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Order ID (e.g. CLD-26-1042)"
            className="flex-1 h-11 px-4 bg-sand-50 border border-sand-300 rounded-full text-sm uppercase placeholder:normal-case"
          />
          <button
            type="submit"
            className="px-5 h-11 bg-ink-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full inline-flex items-center gap-1.5 hover:bg-ink-700"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            Track
          </button>
        </form>

        {/* Quick Demo IDs */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-500">
          <span>Quick try:</span>
          {orders.slice(0, 4).map((o) => (
            <button
              key={o.orderId}
              type="button"
              onClick={() => {
                setQuery(o.orderId);
                runLookup(o.orderId);
              }}
              className={`px-2.5 py-0.5 rounded-full border transition-colors ${
                searchedId.toUpperCase() === o.orderId.toUpperCase()
                  ? 'bg-ink-900 text-white border-ink-900'
                  : 'border-sand-300 hover:border-ink-900'
              }`}
            >
              {o.orderId}
            </button>
          ))}
        </div>

        {lookingUp ? (
          <div className="mt-8 py-12 flex flex-col items-center justify-center gap-2.5 text-xs text-ink-500">
            <Loader2 className="w-6 h-6 animate-spin text-ink-900" aria-hidden="true" />
            <p>Checking courier status...</p>
          </div>
        ) : match ? (
          <div className="mt-6 space-y-5">
            <div className="p-4 rounded-xl bg-sand-50 border border-sand-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <p className="text-ink-400">Order #{match.orderId}</p>
                <p className="font-bold text-ink-900 text-sm mt-0.5">{match.eta}</p>
                <p className="text-ink-500 mt-0.5">Placed: {match.placedAt}</p>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-forest-light text-forest font-semibold">
                  <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                  {STEPS[match.statusStep]}
                </span>
                <p className="text-ink-500 mt-1">{match.courier}</p>
              </div>
            </div>

            {/* 4-Step Timeline */}
            <ol className="grid grid-cols-4 gap-2 text-center">
              {STEPS.map((label, idx) => {
                const done = idx <= match.statusStep;
                return (
                  <li key={label} className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1.5 ${
                        done ? 'bg-forest text-white' : 'bg-sand-200 text-ink-400'
                      }`}
                    >
                      {done ? <Check className="w-4 h-4" aria-hidden="true" /> : idx + 1}
                    </div>
                    <span className={`text-[10px] leading-tight ${done ? 'text-ink-900 font-semibold' : 'text-ink-400'}`}>
                      {label}
                    </span>
                  </li>
                );
              })}
            </ol>

            {/* Recipient & Items */}
            <div className="border-t border-sand-200 pt-4 text-xs space-y-3">
              <p className="text-ink-600">
                <strong className="text-ink-900">Delivering to:</strong> {match.customerName} — {match.address},{' '}
                {match.city} ({match.paymentMethod})
              </p>
              <ul className="space-y-2">
                {match.items.map((it, idx) => (
                  <li key={idx} className="flex items-center gap-3 p-2 rounded-lg bg-sand-50">
                    <img
                      src={it.image}
                      alt={it.title}
                      width={40}
                      height={53}
                      className="w-10 h-[53px] object-cover rounded bg-sand-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-ink-900 truncate">{it.title}</p>
                      <p className="text-ink-500">
                        {it.color} · Size {it.size} · ×{it.quantity}
                      </p>
                    </div>
                    <span className="font-bold">{formatBDT(it.price * it.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between pt-2 border-t border-sand-200 text-sm font-bold text-ink-900">
                <span>Total Amount</span>
                <span>{formatBDT(match.total)}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 py-8 text-center text-sm text-ink-500 space-y-2 bg-sand-50 rounded-xl">
            <Package className="w-8 h-8 mx-auto text-ink-400" aria-hidden="true" />
            <p>
              No order found matching <strong>&ldquo;{searchedId}&rdquo;</strong>.
            </p>
            <p className="text-xs">Try one of the sample IDs above or place a demo order.</p>
          </div>
        )}
      </div>
    </div>
  );
};
