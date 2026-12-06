import React, { useState } from 'react';
import { Loader2, LogOut, Package, Shield, User, X } from 'lucide-react';
import { BD_DIVISIONS, formatBDT } from '../data/catalog';
import { api } from '../lib/api';
import { DemoUser, TrackedOrder } from '../types';

interface AuthModalProps {
  user: DemoUser | null;
  orders: TrackedOrder[];
  onClose: () => void;
  onLogin: (user: DemoUser) => void;
  onLogout: () => void;
  onTrackOrder: (orderId: string) => void;
  onOpenAdmin: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  user,
  orders,
  onClose,
  onLogin,
  onLogout,
  onTrackOrder,
  onOpenAdmin,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Sylhet');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === 'login') {
        const res = await api.login(email.trim(), password);
        onLogin(res.user);
      } else {
        const res = await api.register({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
          city,
        });
        onLogin(res.user);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      await api.logout();
    } catch {
      // clear local UI regardless
    } finally {
      setBusy(false);
      onLogout();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="relative bg-white rounded-2xl max-w-md w-full shadow-2xl p-6 sm:p-7 animate-fade-up"
      >
        <div className="flex items-center justify-between pb-4 border-b border-sand-200">
          <h2 id="auth-title" className="font-display text-xl font-bold text-ink-900">
            {user ? 'My claudeee Account' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-1.5 rounded-full hover:bg-sand-100"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {user ? (
          <div className="mt-5 space-y-5">
            <div className="flex items-center gap-3.5 p-4 rounded-xl bg-sand-50 border border-sand-200">
              <div className="w-11 h-11 rounded-full bg-ink-900 text-white flex items-center justify-center font-display font-bold text-lg shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-xs min-w-0">
                <p className="font-bold text-sm text-ink-900 truncate">
                  {user.name}
                  {user.role === 'admin' && (
                    <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-ink-900 text-white uppercase">
                      Admin
                    </span>
                  )}
                </p>
                <p className="text-ink-500 truncate">{user.email}</p>
                <p className="text-ink-500">
                  {user.city}
                  {user.phone ? ` · ${user.phone}` : ''}
                </p>
              </div>
            </div>

            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="w-full py-2.5 bg-ink-900 text-white rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-ink-700"
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                Open Admin Dashboard
              </button>
            )}

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-500 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" aria-hidden="true" /> Your Orders
              </p>
              {orders.length === 0 ? (
                <p className="text-xs text-ink-500 py-3">No orders placed under this account yet.</p>
              ) : (
                orders.slice(0, 4).map((o) => (
                  <button
                    key={o.orderId}
                    type="button"
                    onClick={() => {
                      onClose();
                      onTrackOrder(o.orderId);
                    }}
                    className="w-full p-3 rounded-lg border border-sand-200 hover:border-ink-900 flex items-center justify-between text-xs transition-colors"
                  >
                    <div className="text-left">
                      <p className="font-bold text-ink-900">#{o.orderId}</p>
                      <p className="text-ink-500">{o.placedAt}</p>
                    </div>
                    <span className="font-bold text-ink-900">{formatBDT(o.total)} →</span>
                  </button>
                ))
              )}
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleLogout()}
              className="w-full py-2.5 border border-sand-300 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 text-ink-700 hover:bg-sand-100"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5 text-sm">
            <div className="grid grid-cols-2 p-1 bg-sand-100 rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`py-2 rounded-md transition-colors ${
                  mode === 'login' ? 'bg-white shadow-sm text-ink-900' : 'text-ink-500'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
                className={`py-2 rounded-md transition-colors ${
                  mode === 'register' ? 'bg-white shadow-sm text-ink-900' : 'text-ink-500'
                }`}
              >
                Register
              </button>
            </div>

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-ink-700 mb-1">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full h-10 px-3 border border-sand-300 rounded-lg text-sm"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-ink-700 mb-1">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 px-3 border border-sand-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label htmlFor="auth-pass" className="block text-xs font-medium text-ink-700 mb-1">
                Password
              </label>
              <input
                id="auth-pass"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'}
                className="w-full h-10 px-3 border border-sand-300 rounded-lg text-sm"
              />
            </div>

            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="auth-phone"
                    className="block text-xs font-medium text-ink-700 mb-1"
                  >
                    Mobile
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XX-XXXXXX"
                    className="w-full h-10 px-3 border border-sand-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="auth-city" className="block text-xs font-medium text-ink-700 mb-1">
                    City
                  </label>
                  <select
                    id="auth-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-10 px-2.5 bg-white border border-sand-300 rounded-lg text-sm"
                  >
                    {BD_DIVISIONS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 bg-ink-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full inline-flex items-center justify-center gap-1.5 hover:bg-ink-700 disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <User className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
