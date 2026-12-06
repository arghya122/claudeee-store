import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Category } from '../types';

interface HeroSlide {
  id: string;
  label: string;
  eyebrow: string;
  headlineTop: string;
  headlineBottom: string;
  body: string;
  image: string;
  alt: string;
  objectPos: string;
  bgColor: string;
  gradientClass: string;
  primaryLabel: string;
  category: Category;
}

const SLIDE_DURATION_MS = 9000;

const SLIDES: HeroSlide[] = [
  {
    id: 'winter-jackets',
    label: 'Jackets',
    eyebrow: 'Winter Drop · 2026 — 2027',
    headlineTop: 'Built for warmth.',
    headlineBottom: 'Cut for every day.',
    body: 'Matte windproof puffer and quilted bomber jackets designed for crisp evenings and morning rides.',
    image: '/images/hero-winter.webp',
    alt: 'South Asian models wearing claudeee matte black puffer jacket and winter layer',
    objectPos: 'object-[72%_top] sm:object-[68%_top] lg:object-center',
    bgColor: '#DFCFC0',
    gradientClass:
      'bg-gradient-to-t from-[#E8DACC]/95 via-[#E8DACC]/55 to-transparent lg:bg-gradient-to-r lg:from-[#E5D6C7]/75 lg:via-[#E5D6C7]/30 lg:to-transparent',
    primaryLabel: 'Shop Jackets',
    category: 'Jacket',
  },
  {
    id: 'fleece-hoodies',
    label: 'Hoodies',
    eyebrow: 'Heavyweight Cotton Fleece',
    headlineTop: 'Soft inside.',
    headlineBottom: 'Solid all winter.',
    body: 'Combed cotton pullover hoodies in adult and junior fits—pre-shrunk with structured double-layer hoods.',
    image: '/images/hero-slide-hoodies.webp',
    alt: 'Two young South Asian men wearing charcoal black and mustard ochre pullover hoodies against a grey wall',
    objectPos: 'object-[74%_20%] sm:object-[70%_18%] lg:object-center',
    bgColor: '#C9C8C3',
    gradientClass:
      'bg-gradient-to-t from-[#D4D3CE]/95 via-[#D4D3CE]/55 to-transparent lg:bg-gradient-to-r lg:from-[#CECDC8]/78 lg:via-[#CECDC8]/25 lg:to-transparent',
    primaryLabel: 'Shop Hoodies',
    category: 'Hoodie',
  },
];

interface HeroProps {
  onShopCategory: (cat: Category) => void;
  onShopAll: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onShopCategory, onShopAll }) => {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);

  const count = SLIDES.length;
  const current = SLIDES[index];
  const autoActive = !isPaused && !isHovered;

  const goTo = useCallback(
    (next: number) => {
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  const nextSlide = useCallback(() => goTo(index + 1), [goTo, index]);
  const prevSlide = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (!autoActive) return;
    const timer = window.setTimeout(() => {
      setIndex((i) => (i + 1) % count);
    }, SLIDE_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [index, autoActive, count]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  };
  const onTouchEnd = () => {
    if (touchStartX.current === null) return;
    if (Math.abs(touchDeltaX.current) > 45) {
      if (touchDeltaX.current < 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextSlide();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevSlide();
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured claudeee winter slides"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onKeyDown={onKeyDown}
      tabIndex={0}
      style={{ backgroundColor: current.bgColor }}
      className="relative w-full overflow-hidden transition-colors duration-[1400ms] ease-in-out focus:outline-none group/hero"
    >
      <div className="relative max-w-[1440px] mx-auto min-h-[520px] sm:min-h-[570px] lg:min-h-[640px] flex items-end lg:items-center">
        {SLIDES.map((slide, i) => {
          const active = i === index;
          return (
            <div
              key={slide.id}
              aria-hidden={!active}
              className={`absolute inset-0 transition-opacity duration-[1400ms] ease-in-out ${
                active ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                width={1600}
                height={900}
                fetchPriority={i === 0 ? 'high' : 'auto'}
                loading={i === 0 ? 'eager' : 'lazy'}
                className={`w-full h-full object-cover ${slide.objectPos} transition-transform duration-[10000ms] ease-out ${
                  active ? 'scale-100' : 'scale-[1.03]'
                }`}
              />
              <div aria-hidden="true" className={`absolute inset-0 ${slide.gradientClass}`} />
            </div>
          );
        })}

        <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14 pt-12 pb-24 sm:pb-28 lg:py-24">
          <div key={current.id} className="max-w-md xl:max-w-lg space-y-4 sm:space-y-5 animate-fade-up">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.24em] text-ink-800">
              {current.eyebrow}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl xl:text-[58px] font-bold text-ink-900 tracking-tight leading-[1.03]">
              {current.headlineTop}
              <br />
              {current.headlineBottom}
            </h1>
            <p className="text-sm sm:text-[15px] text-ink-800/90 leading-relaxed max-w-sm">
              {current.body}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onShopCategory(current.category)}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-ink-900 text-white text-xs sm:text-[13px] font-semibold uppercase tracking-wider rounded-full hover:bg-ink-700 transition-colors"
              >
                {current.primaryLabel}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onShopAll}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/85 backdrop-blur-sm text-ink-900 border border-ink-900/20 text-xs sm:text-[13px] font-semibold uppercase tracking-wider rounded-full hover:bg-white transition-colors"
              >
                Shop All
              </button>
            </div>

            <div className="pt-2 flex items-center gap-5 text-xs font-semibold uppercase tracking-wider text-ink-800">
              {(['Hoodie', 'Jacket'] as Category[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onShopCategory(cat)}
                  className="pb-0.5 border-b border-ink-900/40 hover:border-ink-900 hover:text-ink-900 transition-colors"
                >
                  {cat}s
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Left / Right Arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center backdrop-blur-md bg-white/80 text-ink-900 border border-ink-900/15 hover:bg-white transition-all opacity-75 lg:opacity-0 lg:group-hover/hero:opacity-100 focus:opacity-100"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full items-center justify-center backdrop-blur-md bg-white/80 text-ink-900 border border-ink-900/15 hover:bg-white transition-all opacity-75 lg:opacity-0 lg:group-hover/hero:opacity-100 focus:opacity-100"
        >
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Bottom Progress & Controls */}
        <div className="absolute inset-x-0 bottom-0 z-20 px-5 sm:px-8 lg:px-14 pb-4 sm:pb-6">
          <div className="flex items-end justify-between gap-4">
            <div className="flex-1 max-w-xs grid grid-cols-2 gap-3" role="tablist" aria-label="Select slide">
              {SLIDES.map((s, i) => {
                const active = i === index;
                const past = i < index;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Slide ${i + 1}: ${s.label}`}
                    onClick={() => goTo(i)}
                    className="text-left py-1 group/seg"
                  >
                    <span
                      className={`hidden sm:block text-[10px] font-semibold uppercase tracking-[0.14em] mb-1.5 transition-colors ${
                        active ? 'text-ink-900' : 'text-ink-900/50 group-hover/seg:text-ink-900/85'
                      }`}
                    >
                      0{i + 1} · {s.label}
                    </span>
                    <span className="block h-[3px] w-full rounded-full overflow-hidden bg-ink-900/20">
                      {active ? (
                        <span
                          key={`${index}-${isPaused ? 'p' : 'r'}-${isHovered ? 'h' : 'u'}`}
                          className={`block h-full w-full rounded-full bg-ink-900 ${
                            autoActive ? 'animate-hero-progress' : ''
                          }`}
                          style={
                            autoActive
                              ? { animationDuration: `${SLIDE_DURATION_MS}ms` }
                              : { transform: 'scaleX(0.35)', transformOrigin: 'left center' }
                          }
                        />
                      ) : (
                        <span
                          className="block h-full rounded-full bg-ink-900/65"
                          style={{ width: past ? '100%' : '0%' }}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <span className="text-[11px] font-display font-bold tracking-wider text-ink-900/85 mr-1">
                0{index + 1} / 0{count}
              </span>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="sm:hidden w-8 h-8 rounded-full flex items-center justify-center border bg-white/80 text-ink-900 border-ink-900/15"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="sm:hidden w-8 h-8 rounded-full flex items-center justify-center border bg-white/80 text-ink-900 border-ink-900/15"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Resume autoplay' : 'Pause autoplay'}
                className="w-8 h-8 rounded-full flex items-center justify-center border bg-white/80 text-ink-900 border-ink-900/15 hover:bg-white transition-colors"
              >
                {isPaused ? (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
