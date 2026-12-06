import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';

interface ProductSliderProps {
  id: string;
  eyebrow: string;
  title: string;
  ctaLabel: string;
  products: Product[];
  onQuickAdd: (product: Product, size: string, color: string) => void;
  onOpenDetail: (product: Product) => void;
  onCtaClick: () => void;
}

export const ProductSlider: React.FC<ProductSliderProps> = ({
  id,
  eyebrow,
  title,
  ctaLabel,
  products,
  onQuickAdd,
  onOpenDetail,
  onCtaClick,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft < maxScroll - 8);
    setProgress(maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 0);
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState, products.length]);

  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const slideBy = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);

    const start = el.scrollLeft;
    const distance = direction * Math.max(260, Math.round(el.clientWidth * 0.7));
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const target = Math.min(maxScroll, Math.max(0, start + distance));
    const duration = 750;
    const startTime = performance.now();

    // Temporarily disable snap during JS ease so motion glides slowly without jumping
    const prevSnap = el.style.scrollSnapType;
    el.style.scrollSnapType = 'none';

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      el.scrollLeft = start + (target - start) * eased;
      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        el.style.scrollSnapType = prevSnap;
        animFrameRef.current = null;
        updateScrollState();
      }
    };
    animFrameRef.current = requestAnimationFrame(step);
  };

  return (
    <section
      aria-labelledby={id}
      aria-roledescription="carousel"
      className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pb-16"
    >
      {/* Header row with arrow controls */}
      <div className="flex flex-wrap items-end justify-between mb-7 gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-terracotta">
            {eyebrow}
          </p>
          <h2 id={id} className="font-display text-2xl sm:text-3xl font-bold text-ink-900 mt-1">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onCtaClick}
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-ink-800 border-b border-ink-900 pb-0.5 hover:text-terracotta hover:border-terracotta transition-colors shrink-0"
          >
            {ctaLabel}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => slideBy(-1)}
              disabled={!canPrev}
              aria-label="Scroll products left"
              className="w-9 h-9 rounded-full border border-sand-300 bg-white text-ink-900 flex items-center justify-center hover:border-ink-900 hover:bg-ink-900 hover:text-white transition-colors disabled:opacity-35 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => slideBy(1)}
              disabled={!canNext}
              aria-label="Scroll products right"
              className="w-9 h-9 rounded-full border border-sand-300 bg-white text-ink-900 flex items-center justify-center hover:border-ink-900 hover:bg-ink-900 hover:text-white transition-colors disabled:opacity-35 disabled:pointer-events-none"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Smooth Horizontal Snap-Scroll Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="snap-start shrink-0 w-[72%] sm:w-[44%] md:w-[31%] lg:w-[23.4%]"
          >
            <ProductCard
              product={product}
              onQuickAdd={onQuickAdd}
              onOpenDetail={onOpenDetail}
            />
          </div>
        ))}
      </div>

      {/* Subtle Scroll Progress Rail */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex-1 h-[2px] bg-sand-200 rounded-full overflow-hidden max-w-xs">
          <div
            className="h-full bg-ink-900 rounded-full transition-transform duration-150"
            style={{
              width: '36%',
              transform: `translateX(${progress * 178}%)`,
            }}
          />
        </div>
        <p className="text-[11px] font-medium text-ink-400">
          Swipe or use arrows · {products.length} styles
        </p>
      </div>
    </section>
  );
};
