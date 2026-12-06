import { CartItem, DemoUser, Product, TrackedOrder } from '../types';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data as { error?: string; message?: string }).error ||
      (data as { message?: string }).message ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export interface AdminOverview {
  stats: {
    totalOrders: number;
    pendingOrders: number;
    totalRevenue: number;
    totalSubscribers: number;
    totalCustomers: number;
  };
  orders: (TrackedOrder & { phone?: string })[];
  products: Product[];
  subscribers: { id: number; email: string; createdAt: string }[];
  customers: { id: string; name: string; email: string; phone: string; city: string; role: string; createdAt: string }[];
}

export const api = {
  getProducts: () => request<{ products: Product[] }>('/api/products'),

  addReview: (
    productId: string,
    payload: { author: string; city: string; rating: number; sizeBought: string; comment: string },
  ) =>
    request<{ product: Product }>(`/api/products/${encodeURIComponent(productId)}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  validatePromo: (code: string, subtotal: number) =>
    request<{ valid: boolean; code: string; label: string; type: 'percent' | 'shipping'; value: number; minOrder: number }>(
      '/api/promo/validate',
      { method: 'POST', body: JSON.stringify({ code, subtotal }) },
    ),

  createOrder: (payload: {
    customerName: string;
    phone: string;
    city: string;
    address: string;
    promoCode: string | null;
    items: CartItem[];
  }) =>
    request<{ order: TrackedOrder }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  trackOrder: (orderId: string) =>
    request<{ order: TrackedOrder }>(`/api/orders/${encodeURIComponent(orderId)}`),

  getOrders: () => request<{ orders: TrackedOrder[]; isSample: boolean }>('/api/orders'),

  getMe: () => request<{ user: DemoUser | null; orders?: TrackedOrder[] }>('/api/auth/me'),

  login: (email: string, password: string) =>
    request<{ user: DemoUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone: string;
    city: string;
  }) =>
    request<{ user: DemoUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  subscribeNewsletter: (email: string) =>
    request<{ ok: boolean; alreadySubscribed: boolean; message: string }>('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  adminOverview: () => request<AdminOverview>('/api/admin/overview'),

  adminUpdateOrder: (orderId: string, statusStep: number, eta?: string) =>
    request<{ order: TrackedOrder & { phone?: string } }>(
      `/api/admin/orders/${encodeURIComponent(orderId)}`,
      { method: 'PATCH', body: JSON.stringify({ statusStep, eta }) },
    ),

  adminUpdateProduct: (productId: string, price: number, stockCount: number) =>
    request<{ product: Product }>(`/api/admin/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ price, stockCount }),
    }),
};
