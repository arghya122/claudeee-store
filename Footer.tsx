import React, { useState } from 'react';
import { ArrowRight, Check, Mail, MapPin, Phone, Smartphone } from 'lucide-react';
import { api } from '../lib/api';
import { Category } from '../types';
import { BrandWordmark } from './Navbar';

interface FooterProps {
  onOpenShop: (opts?: { category?: Category; onlyFreeDelivery?: boolean }) => void;
  onOpenTrack: () => void;
  onOpenAdmin: () => void;
  onNotify: (msg: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenShop,
  onOpenTrack,
  onOpenAdmin,
  onNotify,
}) => {
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [subBusy, setSubBusy] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || subBusy) return;
    setSubBusy(true);
    setSubMsg(null);
    try {
      const res = await api.subscribeNewsletter(email.trim());
      setSubMsg({ type: 'ok', text: res.message });
      setEmail('');
      onNotify(res.message);
    } catch (err) {
      setSubMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not subscribe right now.',
      });
    } finally {
      setSubBusy(false);
    }
  };

  return (
    <footer className="bg-ink-900 text-sand-200 pb-20 lg:pb-0">
      {/* App + Newsletter Top Band */}
      <div className="border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sand-400">
              Early Access &amp; Private Drops
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Get 5% off your first claudeee order.
            </h2>
            <p className="text-sm text-sand-400">
              Restock alerts, seasonal lookbooks, and subscriber-only Winter offers. Zero spam.
            </p>
          </div>
          <div className="lg:col-span-6">
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 max-w-lg lg:ml-auto">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <div className="relative flex-1">
                <Mail
                  className="w-4 h-4 text-sand-400 absolute left-4 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubMsg(null);
                  }}
                  placeholder="Enter your email address"
                  className="w-full h-12 pl-11 pr-4 bg-white/10 border border-white/15 rounded-full text-sm text-white placeholder:text-sand-400 focus:bg-white/15 focus:outline-none focus:border-white"
                />
              </div>
              <button
                type="submit"
                disabled={subBusy}
                className="h-12 px-6 bg-white text-ink-900 text-xs font-semibold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-1.5 hover:bg-sand-200 transition-colors shrink-0 disabled:opacity-60"
              >
                {subBusy ? 'Saving...' : 'Subscribe'}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </form>
            {subMsg && (
              <p
                className={`text-xs mt-2 max-w-lg lg:ml-auto inline-flex items-center gap-1.5 ${
                  subMsg.type === 'ok' ? 'text-emerald-300' : 'text-red-300'
                }`}
                role="status"
              >
                {subMsg.type === 'ok' && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                {subMsg.text}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Links Grid */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-12 gap-8">
        <div className="col-span-2 md:col-span-4 space-y-4 pr-4">
          <BrandWordmark inverted size="lg" />
          <p className="text-sm text-sand-400 leading-relaxed max-w-xs">
            Contemporary everyday clothing designed in Bangladesh with traceable long-staple cotton, heavyweight brushed fleece, and honest direct-to-consumer pricing.
          </p>
          <div className="space-y-1.5 text-xs text-sand-300">
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-sand-400" aria-hidden="true" />
              Hotline: +880 9677-442211 (10 AM – 10 PM)
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-sand-400" aria-hidden="true" />
              Online store · Delivery across Bangladesh
            </p>
          </div>
        </div>

        <div className="md:col-span-2 space-y-3 text-xs">
          <h3 className="font-semibold uppercase tracking-[0.16em] text-white">Shop</h3>
          <ul className="space-y-2.5 text-sand-400">
            <li>
              <button
                type="button"
                onClick={() => onOpenShop()}
                className="hover:text-white transition-colors"
              >
                All Products
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenShop({ category: 'Hoodie' })}
                className="hover:text-white transition-colors"
              >
                Hoodies
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenShop({ category: 'Jacket' })}
                className="hover:text-white transition-colors"
              >
                Jackets
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onOpenShop({ onlyFreeDelivery: true })}
                className="hover:text-white transition-colors"
              >
                Free Delivery
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-3 text-xs">
          <h3 className="font-semibold uppercase tracking-[0.16em] text-white">Customer Care</h3>
          <ul className="space-y-2.5 text-sand-400">
            <li>
              <button type="button" onClick={onOpenTrack} className="hover:text-white transition-colors">
                Track Your Order
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNotify('7-day hassle-free size exchange available via doorstep courier pickup.')}
                className="hover:text-white transition-colors"
              >
                7-Day Exchange &amp; Returns
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNotify('Worldwide DHL / FedEx shipping available for orders above 3 kg.')}
                className="hover:text-white transition-colors"
              >
                Worldwide Delivery Info
              </button>
            </li>
          </ul>
        </div>

        <div className="col-span-2 md:col-span-3 space-y-3 text-xs">
          <h3 className="font-semibold uppercase tracking-[0.16em] text-white">claudeee App</h3>
          <p className="text-sand-400 leading-relaxed">
            Shop faster and unlock an extra <strong className="text-white">5% off</strong> every order with code{' '}
            <strong className="text-white">CLAUDEEE5</strong>.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText('CLAUDEEE5').catch(() => {});
                onNotify('Copied code CLAUDEEE5 — apply it in your bag for 5% off!');
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-left transition-colors"
            >
              <Smartphone className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
              <span>
                <span className="block text-[9px] uppercase text-sand-400">Android App</span>
                <span className="font-semibold text-white">Google Play</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText('CLAUDEEE5').catch(() => {});
                onNotify('Copied code CLAUDEEE5 — apply it in your bag for 5% off!');
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-left transition-colors"
            >
              <Smartphone className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
              <span>
                <span className="block text-[9px] uppercase text-sand-400">iOS App</span>
                <span className="font-semibold text-white">App Store</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Payment Badges + Copyright */}
      <div className="border-t border-white/10">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-sand-400">
          <div className="flex items-center gap-3">
            <p>© {new Date().getFullYear()} claudeee Apparel · v0.9 (beta)</p>
            <span className="text-white/20">·</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-sand-400 hover:text-white underline underline-offset-2 transition-colors"
            >
              Admin
            </button>
          </div>
          <div className="flex items-center justify-center gap-2" aria-label="Supported payment method">
            <span className="px-3 py-1 rounded text-[10px] font-bold tracking-wide bg-forest text-white">
              Cash on Delivery (COD)
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
