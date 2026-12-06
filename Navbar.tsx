import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Home,
  LayoutGrid,
  Menu,
  PackageSearch,
  Search,
  ShoppingBag,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { POPULAR_SEARCHES, formatBDT } from '../data/catalog';
import { Category, DemoUser, PageView, Product } from '../types';

export const BrandWordmark: React.FC<{
  light?: boolean;
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
}> = ({ light = false, inverted = false, size = 'md' }) => {
  const isLight = light || inverted;
  return (
    <span className="inline-flex items-center gap-2 select-none">
      <svg
        width={size === 'sm' ? 22 : size === 'lg' ? 30 : 26}
        height={size === 'sm' ? 22 : size === 'lg' ? 30 : 26}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill={isLight ? '#FFFFFF' : '#121211'} />
        <path
          d="M44 23.5A14.5 14.5 0 1 0 44 40.5"
          stroke={isLight ? '#121211' : '#FFFFFF'}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <circle cx="44.5" cy="32" r="3.2" fill="#B83B2A" />
      </svg>
      <span
        className={`font-display font-bold tracking-[-0.04em] lowercase ${
          size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-[26px]' : 'text-[22px]'
        } ${isLight ? 'text-white' : 'text-ink-900'}`}
      >
        claudeee
      </span>
    </span>
  );
};

interface NavbarProps {
  products: Product[];
  view: PageView;
  cartCount: number;
  user: DemoUser | null;
  searchQuery: string;
  recentSearches: string[];
  onGoHome: () => void;
  onOpenShop: (opts?: {
    category?: Category;
    query?: string;
    onlyFreeDelivery?: boolean;
  }) => void;
  onSelectProduct: (product: Product) => void;
  onOpenCart: () => void;
  onOpenTrack: () => void;
  onOpenAuth: () => void;
  onClearRecentSearches: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  products,
  view,
  cartCount,
  user,
  searchQuery,
  recentSearches,
  onGoHome,
  onOpenShop,
  onSelectProduct,
  onOpenCart,
  onOpenTrack,
  onOpenAuth,
  onClearRecentSearches,
}) => {
  const [inputValue, setInputValue] = useState(searchQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setMobileMenuOpen(false);
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const suggestions = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [inputValue, products]);

  const submitSearch = (q: string) => {
    setSearchFocused(false);
    setMobileSearchOpen(false);
    onOpenShop({ query: q.trim() });
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-ink-900 text-sand-100 text-[11px] sm:text-xs">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <p className="truncate font-medium tracking-wide">
            WINTER DROP · Use{' '}
            <span className="text-white font-semibold underline decoration-terracotta underline-offset-2">
              WINTER10
            </span>{' '}
            for 10% off · Cash on Delivery nationwide
          </p>
          <button
            type="button"
            onClick={onOpenTrack}
            className="hidden md:inline-flex items-center gap-1.5 text-sand-300 hover:text-white transition-colors shrink-0"
          >
            <PackageSearch className="w-3.5 h-3.5" aria-hidden="true" />
            Track Order
          </button>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sand-300/80">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu Trigger + Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-ink-900 hover:bg-sand-100 rounded-md transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onGoHome}
              aria-label="claudeee homepage"
              className="py-1 focus-visible:rounded"
            >
              <BrandWordmark />
            </button>
          </div>

          {/* Center: Simple Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-2 whitespace-nowrap">
            <button
              type="button"
              onClick={() => onOpenShop({ category: 'Hoodie' })}
              className="px-3.5 py-2 text-[13px] font-semibold tracking-wide uppercase text-ink-700 hover:text-ink-900 transition-colors"
            >
              Hoodies
            </button>
            <button
              type="button"
              onClick={() => onOpenShop({ category: 'Jacket' })}
              className="px-3.5 py-2 text-[13px] font-semibold tracking-wide uppercase text-ink-700 hover:text-ink-900 transition-colors"
            >
              Jackets
            </button>
            <button
              type="button"
              onClick={() => onOpenShop()}
              className={`px-3.5 py-2 text-[13px] font-semibold tracking-wide uppercase transition-colors border-b-2 ${
                view === 'shop'
                  ? 'border-ink-900 text-ink-900'
                  : 'border-transparent text-ink-700 hover:text-ink-900'
              }`}
            >
              Shop All
            </button>
          </nav>

          {/* Right: Search + Account + Bag */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Desktop Search */}
            <div ref={searchBoxRef} className="hidden md:block relative w-52 lg:w-64">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitSearch(inputValue);
                }}
              >
                <label htmlFor="desktop-search" className="sr-only">
                  Search hoodies and jackets
                </label>
                <Search
                  className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="desktop-search"
                  type="search"
                  value={inputValue}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Search hoodies, jackets..."
                  className="w-full h-9 pl-9 pr-3 bg-sand-100 border border-transparent focus:border-ink-900 focus:bg-white rounded-full text-xs text-ink-900 placeholder:text-ink-400 transition-colors"
                />
              </form>

              {searchFocused && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-sand-200 shadow-xl p-3.5 z-50 space-y-3">
                  {inputValue.trim() ? (
                    suggestions.length > 0 ? (
                      <div className="space-y-1.5">
                        {suggestions.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setSearchFocused(false);
                              onSelectProduct(p);
                            }}
                            className="w-full flex items-center gap-3 p-1.5 rounded-lg hover:bg-sand-50 text-left"
                          >
                            <img
                              src={p.image}
                              alt={p.alt}
                              width={40}
                              height={53}
                              className="w-10 h-[53px] object-cover rounded bg-sand-200 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-ink-900 truncate">{p.title}</p>
                              <p className="text-[11px] text-ink-500">{formatBDT(p.price)}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-ink-500 py-2 text-center">
                        No products matching &ldquo;{inputValue}&rdquo;.
                      </p>
                    )
                  ) : (
                    <>
                      {recentSearches.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-ink-400">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" aria-hidden="true" /> Recent
                            </span>
                            <button
                              type="button"
                              onClick={onClearRecentSearches}
                              className="hover:text-ink-900"
                            >
                              Clear
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {recentSearches.map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => submitSearch(r)}
                                className="px-2.5 py-1 bg-sand-100 rounded-full text-[11px] text-ink-700 hover:bg-sand-200"
                              >
                                {r}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-400 inline-flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" aria-hidden="true" /> Popular
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {POPULAR_SEARCHES.map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => submitSearch(term)}
                              className="px-2.5 py-1 border border-sand-300 rounded-full text-[11px] text-ink-700 hover:border-ink-900"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Search Icon */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen(true)}
              aria-label="Search products"
              className="md:hidden p-2 text-ink-800 hover:bg-sand-100 rounded-full"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Account */}
            <button
              type="button"
              onClick={onOpenAuth}
              aria-label={user ? `Account: ${user.name}` : 'Sign in'}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 text-ink-800 hover:bg-sand-100 rounded-full transition-colors"
            >
              <User className="w-5 h-5" aria-hidden="true" />
              {user && (
                <span className="hidden xl:inline text-xs font-semibold max-w-[76px] truncate">
                  {user.name.split(' ')[0]}
                </span>
              )}
            </button>

            {/* Bag */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag (${cartCount} items)`}
              className="relative inline-flex items-center gap-1.5 px-2.5 py-2 text-ink-900 hover:bg-sand-100 rounded-full transition-colors"
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-ink-900 text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Search Overlay */}
      {mobileSearchOpen && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col">
          <div className="h-16 px-4 border-b border-sand-200 flex items-center gap-2">
            <form
              className="flex-1 relative"
              onSubmit={(e) => {
                e.preventDefault();
                submitSearch(inputValue);
              }}
            >
              <Search
                className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search hoodies, jackets..."
                className="w-full h-10 pl-9 pr-3 bg-sand-100 rounded-full text-sm"
              />
            </form>
            <button
              type="button"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="Close search"
              className="p-2 text-ink-700"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {inputValue.trim() ? (
              suggestions.length > 0 ? (
                <div className="space-y-2">
                  {suggestions.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setMobileSearchOpen(false);
                        onSelectProduct(p);
                      }}
                      className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-sand-50 text-left"
                    >
                      <img
                        src={p.image}
                        alt={p.alt}
                        width={48}
                        height={64}
                        className="w-12 h-16 shrink-0 object-cover rounded bg-sand-200"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink-900 truncate">{p.title}</p>
                        <p className="text-xs text-ink-500">{formatBDT(p.price)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink-500 text-center py-8">
                  No matches for &ldquo;{inputValue}&rdquo;.
                </p>
              )
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">
                  Popular Searches
                </p>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => submitSearch(term)}
                      className="px-3.5 py-2 bg-sand-100 rounded-full text-xs font-medium text-ink-800"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Simple Mobile Slide-Out Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile menu"
            className="relative w-[80%] max-w-xs bg-white h-full flex flex-col shadow-2xl animate-slide-left"
          >
            <div className="h-16 px-5 border-b border-sand-200 flex items-center justify-between">
              <BrandWordmark size="sm" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 -mr-2 text-ink-700 hover:bg-sand-100 rounded-full"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-5 py-5 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGoHome();
                }}
                className="block w-full text-left py-2.5 px-2 rounded-lg text-sm font-semibold text-ink-900 hover:bg-sand-100"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenShop();
                }}
                className="block w-full text-left py-2.5 px-2 rounded-lg text-sm font-semibold text-ink-900 hover:bg-sand-100"
              >
                Shop All
              </button>
              <div className="my-3 border-t border-sand-200 pt-3 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenShop({ category: 'Hoodie' });
                  }}
                  className="block w-full text-left py-2.5 px-2 rounded-lg text-sm text-ink-800 hover:bg-sand-100"
                >
                  Hoodies
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenShop({ category: 'Jacket' });
                  }}
                  className="block w-full text-left py-2.5 px-2 rounded-lg text-sm text-ink-800 hover:bg-sand-100"
                >
                  Jackets
                </button>
              </div>
              <div className="my-3 border-t border-sand-200 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenTrack();
                  }}
                  className="flex items-center gap-2 w-full text-left py-2.5 px-2 rounded-lg text-sm text-ink-700 hover:bg-sand-100"
                >
                  <PackageSearch className="w-4 h-4" aria-hidden="true" /> Track Order
                </button>
              </div>
            </nav>
            <div className="p-4 border-t border-sand-200">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full py-2.5 rounded-full bg-ink-900 text-white text-xs font-semibold"
              >
                {user ? `Signed in as ${user.name}` : 'Sign In / Create Account'}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Clean 4-Tab Mobile Bottom Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-sand-300 grid grid-cols-4 h-14 text-[10px] font-medium text-ink-500"
      >
        <button
          type="button"
          onClick={onGoHome}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            view === 'home' ? 'text-ink-900 font-semibold' : ''
          }`}
        >
          <Home className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenShop()}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            view === 'shop' ? 'text-ink-900 font-semibold' : ''
          }`}
        >
          <LayoutGrid className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Shop</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileSearchOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5"
        >
          <Search className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Search</span>
        </button>
        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center gap-0.5"
        >
          <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Bag{cartCount > 0 ? ` (${cartCount})` : ''}</span>
        </button>
      </nav>
    </>
  );
};
