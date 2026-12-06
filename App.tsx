import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Globe2,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { AdminModal } from './components/AdminModal';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CategoryRail } from './components/CategoryRail';
import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LookbookSlider } from './components/LookbookSlider';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductSlider } from './components/ProductSlider';
import { ShopCatalog } from './components/ShopCatalog';
import { TrackOrderModal } from './components/TrackOrderModal';
import { PRODUCTS, SAMPLE_ORDERS } from './data/catalog';
import { api } from './lib/api';
import {
  CartItem,
  Category,
  DemoUser,
  FilterState,
  PageView,
  Product,
  ProductReview,
  TrackedOrder,
} from './types';

const DEFAULT_FILTERS: FilterState = {
  query: '',
  departments: [],
  categories: [],
  sizes: [],
  maxPrice: 3500,
  onlyNew: false,
  onlyWinter: false,
  onlyTopSelling: false,
  onlyFreeDelivery: false,
  sort: 'featured',
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [view, setView] = useState<PageView>('home');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [homeTab, setHomeTab] = useState<'all' | Category>('all');

  const [cart, setCart] = useState<CartItem[]>(() => loadJSON('claudeee_cart', []));
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    loadJSON('claudeee_recent_searches', []),
  );
  const [orders, setOrders] = useState<TrackedOrder[]>(SAMPLE_ORDERS);
  const [user, setUser] = useState<DemoUser | null>(null);
  const [promoCode, setPromoCode] = useState<string | null>(null);

  // Overlays & modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackInitId, setTrackInitId] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Subtle server-style loading states
  const [bootLoading, setBootLoading] = useState(true);
  const [routeKey, setRouteKey] = useState(0);
  const [routeLoading, setRouteLoading] = useState(false);
  const [tabLoading, setTabLoading] = useState(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await api.getProducts();
      if (res.products.length > 0) setProducts(res.products);
    } catch {
      // keep fallback catalog if running statically without server
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    try {
      const res = await api.getOrders();
      setOrders(res.orders);
    } catch {
      // ignore when offline
    }
  }, []);

  useEffect(() => {
    let active = true;
    const minDelay = new Promise((r) => window.setTimeout(r, 650));
    const loadAll = Promise.allSettled([api.getProducts(), api.getMe(), api.getOrders()]).then(
      ([prodRes, meRes, ordRes]) => {
        if (!active) return;
        if (prodRes.status === 'fulfilled' && prodRes.value.products.length > 0) {
          setProducts(prodRes.value.products);
        }
        if (meRes.status === 'fulfilled' && meRes.value.user) {
          setUser(meRes.value.user);
          if (meRes.value.orders) setOrders(meRes.value.orders);
        } else if (ordRes.status === 'fulfilled') {
          setOrders(ordRes.value.orders);
        }
      },
    );
    void Promise.all([minDelay, loadAll]).then(() => {
      if (active) setBootLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const triggerRouteBar = useCallback(() => {
    setRouteKey((k) => k + 1);
    setRouteLoading(true);
    window.setTimeout(() => setRouteLoading(false), 540);
  }, []);

  const switchHomeTab = useCallback(
    (tab: 'all' | Category) => {
      if (tab === homeTab) return;
      setHomeTab(tab);
      setTabLoading(true);
      window.setTimeout(() => setTabLoading(false), 380);
    },
    [homeTab],
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist client state
  useEffect(() => {
    localStorage.setItem('claudeee_cart', JSON.stringify(cart));
    console.log('[debug] cart updated:', cart.length, 'items');
  }, [cart]);
  useEffect(() => {
    localStorage.setItem('claudeee_recent_searches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  // Read initial URL query parameters
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('view') === 'shop') {
      const cat = sp.get('cat');
      const validCat: Category[] = cat === 'Hoodie' || cat === 'Jacket' ? [cat] : [];
      setFilters({
        ...DEFAULT_FILTERS,
        query: sp.get('q') ?? '',
        categories: validCat,
      });
      setView('shop');
    }
  }, []);

  const syncUrl = useCallback((nextView: PageView, nextFilters: FilterState) => {
    const sp = new URLSearchParams();
    if (nextView === 'shop') {
      sp.set('view', 'shop');
      if (nextFilters.query.trim()) sp.set('q', nextFilters.query.trim());
      if (nextFilters.categories.length === 1) sp.set('cat', nextFilters.categories[0]);
    }
    const qs = sp.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, []);

  const openShop = useCallback(
    (opts?: { category?: Category; query?: string; onlyFreeDelivery?: boolean }) => {
      const next: FilterState = {
        ...DEFAULT_FILTERS,
        categories: opts?.category ? [opts.category] : [],
        query: opts?.query ?? '',
        onlyFreeDelivery: Boolean(opts?.onlyFreeDelivery),
      };
      if (opts?.query && opts.query.trim()) {
        const clean = opts.query.trim();
        setRecentSearches((prev) =>
          [clean, ...prev.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6),
        );
      }
      setFilters(next);
      triggerRouteBar();
      window.setTimeout(() => {
        setView('shop');
        syncUrl('shop', next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 240);
    },
    [syncUrl, triggerRouteBar],
  );

  const goHome = useCallback(() => {
    triggerRouteBar();
    window.setTimeout(() => {
      setView('home');
      syncUrl('home', DEFAULT_FILTERS);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 220);
  }, [syncUrl, triggerRouteBar]);

  const addToCart = useCallback(
    (product: Product, size: string, color: string, quantity = 1, openDrawer = true) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.size === size && i.color === color,
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
          return copy;
        }
        return [...prev, { productId: product.id, size, color, quantity }];
      });
      if (openDrawer) setCartOpen(true);
      notify(`Added ${product.title} (${size}) to bag`);
    },
    [notify],
  );

  const updateCartQty = useCallback((idx: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === idx ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeCartItem = useCallback((idx: number) => {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const handleAddReview = useCallback(
    async (productId: string, review: ProductReview) => {
      try {
        const { product: updated } = await api.addReview(productId, {
          author: review.author,
          city: review.city,
          rating: review.rating,
          sizeBought: review.sizeBought,
          comment: review.comment,
        });
        setProducts((prev) => prev.map((p) => (p.id === productId ? updated : p)));
        setSelectedProduct((cur) => (cur?.id === productId ? updated : cur));
        notify('Thank you! Your review was saved.');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Could not save review.');
      }
    },
    [notify],
  );

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);

  const curatedGrid = useMemo(() => {
    if (homeTab === 'all') return products;
    return products.filter((p) => p.category === homeTab);
  }, [products, homeTab]);

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    return products.filter((p) => p.id !== selectedProduct.id).slice(0, 4);
  }, [products, selectedProduct]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink-900">
      {routeLoading && (
        <div
          key={routeKey}
          aria-hidden="true"
          className="fixed top-0 inset-x-0 h-[3px] z-[70] bg-ink-900 animate-route-bar pointer-events-none"
        />
      )}

      {/* Brief first-load splash */}
      <div
        aria-hidden={!bootLoading}
        className={`fixed inset-0 z-[80] bg-sand-50 flex flex-col items-center justify-center gap-4 transition-opacity duration-500 ${
          bootLoading ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <p className="font-display text-2xl sm:text-3xl font-bold tracking-[0.22em] uppercase text-ink-900">
          claudeee
        </p>
        <div className="w-36 h-[2px] bg-sand-200 rounded-full overflow-hidden">
          <span
            className="block h-full w-full bg-ink-900 animate-hero-progress"
            style={{ animationDuration: '720ms' }}
          />
        </div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-ink-400">
          Loading collection...
        </p>
      </div>

      <Navbar
        products={products}
        view={view}
        cartCount={cartCount}
        user={user}
        searchQuery={filters.query}
        recentSearches={recentSearches}
        onGoHome={goHome}
        onOpenShop={openShop}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onOpenCart={() => setCartOpen(true)}
        onOpenTrack={() => {
          setTrackInitId('');
          setTrackOpen(true);
        }}
        onOpenAuth={() => setAuthOpen(true)}
        onClearRecentSearches={() => setRecentSearches([])}
      />

      <main className="flex-1">
        {view === 'home' ? (
          <>
            {/* 1. 2-Slide Campaign Hero (Jackets & Hoodies) */}
            <Hero
              onShopCategory={(cat) => openShop({ category: cat })}
              onShopAll={() => openShop()}
            />

            {/* 2. Value Strip */}
            <div className="border-b border-sand-200 bg-sand-50">
              <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-ink-700">
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-ink-900 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-ink-900">Free delivary</strong> over ৳2,000
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-ink-900 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-ink-900">Cash on delivery</strong> · inspect first
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <RefreshCw className="w-4 h-4 text-ink-900 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-ink-900">7-day exchange</strong> via courier
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe2 className="w-4 h-4 text-ink-900 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-ink-900">Nationwide</strong> courier delivery
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Shop by Category (Hoodies & Jackets) */}
            <CategoryRail onSelect={({ category }) => openShop({ category })} />

            {/* 4. Featured Product Slides */}
            <ProductSlider
              id="new-arrivals-heading"
              eyebrow="Winter 2026–27"
              title="New Arrivals"
              ctaLabel="Shop All"
              products={products}
              onQuickAdd={(p, sz, col) => addToCart(p, sz, col, 1, false)}
              onOpenDetail={(p) => setSelectedProduct(p)}
              onCtaClick={() => openShop()}
            />

            {/* 5. Lookbook 2-Slide Showcase */}
            <LookbookSlider
              products={products}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onOpenShop={openShop}
            />

            {/* 6. Collection Grid with Hoodies / Jackets Tabs */}
            <section
              aria-labelledby="curated-heading"
              className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-16"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-400">
                    Limited Winter Batch
                  </p>
                  <h2
                    id="curated-heading"
                    className="font-display text-2xl sm:text-3xl font-bold text-ink-900 mt-1"
                  >
                    Our Collection
                  </h2>
                </div>
                <div
                  className="flex items-center gap-1.5"
                  role="tablist"
                  aria-label="Filter collection by clothing type"
                >
                  {(['all', 'Hoodie', 'Jacket'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={homeTab === tab}
                      onClick={() => switchHomeTab(tab)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                        homeTab === tab
                          ? 'bg-ink-900 text-white'
                          : 'bg-sand-100 text-ink-700 hover:bg-sand-200'
                      }`}
                    >
                      {tab === 'all' ? 'All' : `${tab}s`}
                    </button>
                  ))}
                </div>
              </div>

              {tabLoading ? (
                <div
                  className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10"
                  aria-label="Loading products"
                >
                  {Array.from({ length: Math.max(2, curatedGrid.length) }).map((_, i) => (
                    <div key={i} className="animate-pulse space-y-3">
                      <div className="aspect-[3/4] rounded-xl bg-sand-200" />
                      <div className="h-3.5 w-3/4 rounded bg-sand-200" />
                      <div className="h-3 w-1/3 rounded bg-sand-100" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 animate-fade-up">
                  {curatedGrid.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onQuickAdd={(p, sz, col) => addToCart(p, sz, col, 1, false)}
                      onOpenDetail={(p) => setSelectedProduct(p)}
                    />
                  ))}
                </div>
              )}

              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => openShop(homeTab === 'all' ? undefined : { category: homeTab })}
                  className="inline-flex items-center gap-2 px-7 py-3.5 border border-ink-900 text-ink-900 text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-ink-900 hover:text-white transition-colors"
                >
                  Open Catalog ({products.length} Items)
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </section>

            {/* 7. Quality Promise */}
            <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
              <div className="p-8 sm:p-10 rounded-2xl bg-sand-100 border border-sand-200 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="space-y-3 max-w-xl">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-500">
                    <Award className="w-3.5 h-3.5 text-forest" aria-hidden="true" />
                    The claudeee Standard
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink-900">
                    Made for Bangladeshi winters &amp; everyday wear.
                  </h2>
                  <p className="text-sm text-ink-600 leading-relaxed">
                    Every hoodie and jacket is pre-shrunk and checked before dispatch—backed by Cash
                    on Delivery and easy 7-day size exchanges via courier.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-6 sm:gap-8 pt-5 lg:pt-0 border-t lg:border-t-0 lg:border-l border-sand-300 lg:pl-10 shrink-0">
                  <div>
                    <p className="font-display text-2xl font-bold text-ink-900">7 Days</p>
                    <p className="text-xs text-ink-500 mt-0.5">Easy size exchange</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-ink-900">2–3 Days</p>
                    <p className="text-xs text-ink-500 mt-0.5">Nationwide delivery</p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold text-ink-900">COD</p>
                    <p className="text-xs text-ink-500 mt-0.5">Inspect before paying</p>
                  </div>
                </div>
              </div>
            </section>
          </>
        ) : (
          <ShopCatalog
            products={products}
            filters={filters}
            onChangeFilters={(next) => {
              setFilters(next);
              syncUrl('shop', next);
            }}
            onResetFilters={() => {
              setFilters(DEFAULT_FILTERS);
              syncUrl('shop', DEFAULT_FILTERS);
            }}
            onBackHome={goHome}
            onQuickAdd={(p, sz, col) => addToCart(p, sz, col, 1, false)}
            onOpenDetail={(p) => setSelectedProduct(p)}
          />
        )}
      </main>

      <Footer
        onOpenShop={openShop}
        onOpenTrack={() => {
          setTrackInitId('');
          setTrackOpen(true);
        }}
        onOpenAdmin={() => setAdminOpen(true)}
        onNotify={notify}
      />

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          related={relatedProducts}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={(p, sz, col, qty) => {
            addToCart(p, sz, col, qty, true);
            setSelectedProduct(null);
          }}
          onBuyNow={(p, sz, col, qty) => {
            addToCart(p, sz, col, qty, false);
            setSelectedProduct(null);
            setCheckoutOpen(true);
          }}
          onAddReview={handleAddReview}
          onSelectRelated={(p) => setSelectedProduct(p)}
        />
      )}

      {/* Slide-out Shopping Bag Drawer */}
      {cartOpen && (
        <CartDrawer
          items={cart}
          products={products}
          promoCode={promoCode}
          onClose={() => setCartOpen(false)}
          onUpdateQty={updateCartQty}
          onRemove={removeCartItem}
          onApplyPromo={(code) => {
            setPromoCode(code);
            if (code) notify(`Promo ${code} applied!`);
          }}
          onCheckout={() => {
            setCartOpen(false);
            setCheckoutOpen(true);
          }}
          onContinueShopping={() => {
            setCartOpen(false);
            openShop();
          }}
        />
      )}

      {/* COD Demo Checkout Modal */}
      {checkoutOpen && (
        <CheckoutModal
          items={cart}
          products={products}
          promoCode={promoCode}
          user={user}
          onClose={() => setCheckoutOpen(false)}
          onPlaceOrder={(order) => {
            setOrders((prev) => [order, ...prev.filter((o) => o.orderId !== order.orderId)]);
            setCart([]);
            setPromoCode(null);
            void refreshProducts();
            notify(`Order ${order.orderId} saved!`);
          }}
          onTrackNewOrder={(orderId) => {
            setCheckoutOpen(false);
            setTrackInitId(orderId);
            setTrackOpen(true);
          }}
        />
      )}

      {/* Track Order Modal */}
      {trackOpen && (
        <TrackOrderModal
          orders={orders}
          initialOrderId={trackInitId}
          onClose={() => setTrackOpen(false)}
        />
      )}

      {/* Account Auth Modal */}
      {authOpen && (
        <AuthModal
          user={user}
          orders={orders}
          onClose={() => setAuthOpen(false)}
          onLogin={(u) => {
            setUser(u);
            void refreshOrders();
            notify(`Signed in as ${u.name}`);
          }}
          onLogout={() => {
            setUser(null);
            void refreshOrders();
            notify('Signed out');
          }}
          onTrackOrder={(orderId) => {
            setTrackInitId(orderId);
            setTrackOpen(true);
          }}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      )}

      {/* Admin Dashboard Modal */}
      {adminOpen && (
        <AdminModal
          user={user}
          onLoginSuccess={(u) => {
            setUser(u);
            void refreshOrders();
          }}
          onProductsChanged={() => void refreshProducts()}
          onNotify={notify}
          onClose={() => setAdminOpen(false)}
        />
      )}

      {/* Accessible Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-ink-900 text-white px-4 py-2.5 rounded-full shadow-xl text-xs font-medium inline-flex items-center gap-2 max-w-[90vw] animate-fade-up"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}
