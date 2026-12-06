import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Loader2,
  Lock,
  Mail,
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { formatBDT } from '../data/catalog';
import { AdminOverview, api } from '../lib/api';
import { DemoUser } from '../types';

const STATUS_LABELS = ['Order Confirmed', 'Packed at Hub', 'In Transit', 'Delivered'];

interface AdminModalProps {
  user: DemoUser | null;
  onLoginSuccess: (u: DemoUser) => void;
  onProductsChanged: () => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  user,
  onLoginSuccess,
  onProductsChanged,
  onNotify,
  onClose,
}) => {
  const [tab, setTab] = useState<'orders' | 'inventory' | 'subscribers'>('orders');
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Admin sign-in state
  const [email, setEmail] = useState('admin@claudeee.com');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Inline inventory drafts
  const [drafts, setDrafts] = useState<Record<string, { price: string; stock: string }>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const isAdmin = user?.role === 'admin';

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.adminOverview();
      setData(res);
      const nextDrafts: Record<string, { price: string; stock: string }> = {};
      for (const p of res.products) {
        nextDrafts[p.id] = { price: String(p.price), stock: String(p.stockCount) };
      }
      setDrafts(nextDrafts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void loadOverview();
    }
  }, [isAdmin, loadOverview]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    setError(null);
    try {
      const { user: loggedIn } = await api.login(email, password);
      onLoginSuccess(loggedIn);
      if (loggedIn.role !== 'admin') {
        setError('Signed in, but this account does not have admin access.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setSigningIn(false);
    }
  };

  const updateOrderStatus = async (orderId: string, nextStep: number) => {
    setSavingId(orderId);
    try {
      const { order } = await api.adminUpdateOrder(orderId, nextStep);
      setData((prev) =>
        prev
          ? {
              ...prev,
              orders: prev.orders.map((o) => (o.orderId === orderId ? order : o)),
              stats: {
                ...prev.stats,
                pendingOrders: prev.orders
                  .map((o) => (o.orderId === orderId ? order : o))
                  .filter((o) => o.statusStep < 3).length,
              },
            }
          : prev,
      );
      onNotify(`Order #${orderId} → ${STATUS_LABELS[nextStep]}`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not update order.');
    } finally {
      setSavingId(null);
    }
  };

  const saveProduct = async (productId: string) => {
    const d = drafts[productId];
    if (!d) return;
    setSavingId(productId);
    try {
      const { product } = await api.adminUpdateProduct(productId, Number(d.price), Number(d.stock));
      setData((prev) =>
        prev
          ? { ...prev, products: prev.products.map((p) => (p.id === productId ? product : p)) }
          : prev,
      );
      onProductsChanged();
      onNotify(`Saved ${product.sku} (৳${product.price}, stock ${product.stockCount})`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not update product.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
        className="relative bg-white w-full max-w-4xl h-full sm:h-auto sm:max-h-[90vh] sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-up"
      >
        <div className="px-6 py-4 border-b border-sand-200 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-ink-900" aria-hidden="true" />
            <h2 id="admin-modal-title" className="font-display text-lg font-bold text-ink-900">
              claudeee Admin · SQLite Backend
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => void loadOverview()}
                aria-label="Refresh data"
                className="p-2 rounded-full hover:bg-sand-100 text-ink-700"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="p-2 rounded-full hover:bg-sand-100 text-ink-700"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!isAdmin ? (
            <form onSubmit={handleAdminLogin} className="max-w-sm mx-auto py-8 space-y-4">
              <div className="text-center space-y-1">
                <p className="font-display text-xl font-bold text-ink-900">Admin Sign In</p>
                <p className="text-xs text-ink-500">
                  Manage COD orders, update courier status, and edit stock levels.
                </p>
              </div>
              <div>
                <label htmlFor="adm-email" className="block text-xs font-medium text-ink-700 mb-1">
                  Admin Email
                </label>
                <input
                  id="adm-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 border border-sand-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label htmlFor="adm-pass" className="block text-xs font-medium text-ink-700 mb-1">
                  Password
                </label>
                <input
                  id="adm-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full h-10 px-3 border border-sand-300 rounded-lg text-sm"
                />
              </div>
              {error && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-3 bg-ink-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-ink-700 disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {signingIn && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Sign In to Admin
              </button>
            </form>
          ) : loading && !data ? (
            <div className="py-16 flex flex-col items-center justify-center gap-2 text-xs text-ink-500">
              <Loader2 className="w-6 h-6 animate-spin text-ink-900" aria-hidden="true" />
              Loading database records...
            </div>
          ) : error && !data ? (
            <p className="text-sm text-red-600 text-center py-10">{error}</p>
          ) : data ? (
            <div className="space-y-6">
              {/* Stats Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-xl bg-sand-50 border border-sand-200">
                  <p className="text-[11px] text-ink-500 flex items-center gap-1">
                    <Package className="w-3.5 h-3.5" aria-hidden="true" /> Orders
                  </p>
                  <p className="font-display text-2xl font-bold text-ink-900 mt-1">
                    {data.stats.totalOrders}
                  </p>
                  <p className="text-[11px] text-ink-400">{data.stats.pendingOrders} active</p>
                </div>
                <div className="p-4 rounded-xl bg-sand-50 border border-sand-200">
                  <p className="text-[11px] text-ink-500 flex items-center gap-1">
                    <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" /> COD Total
                  </p>
                  <p className="font-display text-2xl font-bold text-ink-900 mt-1">
                    {formatBDT(data.stats.totalRevenue)}
                  </p>
                  <p className="text-[11px] text-forest font-medium">Cash on Delivery</p>
                </div>
                <div className="p-4 rounded-xl bg-sand-50 border border-sand-200">
                  <p className="text-[11px] text-ink-500 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" /> Customers
                  </p>
                  <p className="font-display text-2xl font-bold text-ink-900 mt-1">
                    {data.stats.totalCustomers}
                  </p>
                  <p className="text-[11px] text-ink-400">registered</p>
                </div>
                <div className="p-4 rounded-xl bg-sand-50 border border-sand-200">
                  <p className="text-[11px] text-ink-500 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" /> Subscribers
                  </p>
                  <p className="font-display text-2xl font-bold text-ink-900 mt-1">
                    {data.stats.totalSubscribers}
                  </p>
                  <p className="text-[11px] text-ink-400">newsletter</p>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-2 border-b border-sand-200 pb-3">
                {(
                  [
                    { id: 'orders', label: `Orders (${data.orders.length})` },
                    { id: 'inventory', label: `Inventory (${data.products.length})` },
                    { id: 'subscribers', label: `Subscribers (${data.subscribers.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      tab === t.id
                        ? 'bg-ink-900 text-white'
                        : 'bg-sand-100 text-ink-700 hover:bg-sand-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {tab === 'orders' && (
                <div className="space-y-3">
                  {data.orders.map((o) => (
                    <div
                      key={o.orderId}
                      className="p-4 rounded-xl border border-sand-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-ink-900">#{o.orderId}</span>
                          <span className="px-2 py-0.5 rounded bg-sand-100 text-ink-700 font-semibold">
                            {formatBDT(o.total)} · COD
                          </span>
                          <span className="text-ink-400">{o.placedAt}</span>
                        </div>
                        <p className="text-ink-700">
                          <strong>{o.customerName}</strong> ({o.phone || 'no phone'}) — {o.address},{' '}
                          {o.city}
                        </p>
                        <p className="text-ink-500">
                          {o.items.map((i) => `${i.title} (${i.size} ×${i.quantity})`).join(', ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <label htmlFor={`st-${o.orderId}`} className="sr-only">
                          Status for {o.orderId}
                        </label>
                        <select
                          id={`st-${o.orderId}`}
                          disabled={savingId === o.orderId}
                          value={o.statusStep}
                          onChange={(e) => void updateOrderStatus(o.orderId, Number(e.target.value))}
                          className="h-9 px-3 border border-sand-300 rounded-lg text-xs font-semibold bg-sand-50 text-ink-900"
                        >
                          {STATUS_LABELS.map((lbl, idx) => (
                            <option key={lbl} value={idx}>
                              {idx + 1}. {lbl}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'inventory' && (
                <div className="space-y-2.5">
                  {data.products.map((p) => {
                    const d = drafts[p.id] || { price: String(p.price), stock: String(p.stockCount) };
                    return (
                      <div
                        key={p.id}
                        className="p-3.5 rounded-xl border border-sand-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={p.image}
                            alt={p.alt}
                            width={40}
                            height={53}
                            className="w-10 h-[53px] object-cover rounded bg-sand-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-ink-900 truncate">{p.title}</p>
                            <p className="text-ink-500">
                              {p.sku} · {p.category} · {p.reviewCount} reviews ({p.rating}★)
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <label className="text-[11px] text-ink-500">
                            ৳
                            <input
                              type="number"
                              min={100}
                              value={d.price}
                              onChange={(e) =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [p.id]: { ...d, price: e.target.value },
                                }))
                              }
                              className="w-20 h-8 px-2 ml-1 border border-sand-300 rounded text-xs font-semibold text-ink-900"
                            />
                          </label>
                          <label className="text-[11px] text-ink-500">
                            Stock
                            <input
                              type="number"
                              min={0}
                              value={d.stock}
                              onChange={(e) =>
                                setDrafts((prev) => ({
                                  ...prev,
                                  [p.id]: { ...d, stock: e.target.value },
                                }))
                              }
                              className="w-16 h-8 px-2 ml-1 border border-sand-300 rounded text-xs font-semibold text-ink-900"
                            />
                          </label>
                          <button
                            type="button"
                            disabled={savingId === p.id}
                            onClick={() => void saveProduct(p.id)}
                            className="h-8 px-3 bg-ink-900 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1 hover:bg-ink-700 disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            Save
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === 'subscribers' && (
                <div>
                  {data.subscribers.length === 0 ? (
                    <p className="text-xs text-ink-500 py-8 text-center">
                      No newsletter subscribers yet. Try subscribing in the footer!
                    </p>
                  ) : (
                    <ul className="divide-y divide-sand-200 border border-sand-200 rounded-xl text-xs">
                      {data.subscribers.map((s) => (
                        <li key={s.id} className="px-4 py-3 flex items-center justify-between gap-3">
                          <span className="font-medium text-ink-900">{s.email}</span>
                          <span className="text-ink-400">{s.createdAt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
