import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Category, Product } from '../types';
import { formatBDT } from '../data/catalog';

interface LookChapter {
  id: string;
  tag: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  productIds: [string, string];
  category: Category;
}

const CHAPTERS: LookChapter[] = [
  {
    id: 'winter-jackets',
    tag: '01 · Jackets',
    eyebrow: 'Lookbook · 01 / 02',
    title: 'Outerwear made for crisp mornings.',
    description:
      'Choose between our high-loft matte black puffer or lightweight forest-olive quilted bomber—both with water-repellent shells and free delivery.',
    ctaLabel: 'Shop Jackets',
    productIds: ['cld-706', 'cld-702'],
    category: 'Jacket',
  },
  {
    id: 'fleece-hoodies',
    tag: '02 · Hoodies',
    eyebrow: 'Lookbook · 02 / 02',
    title: 'Everyday fleece for adults & kids.',
    description:
      'Combed cotton adult pullover paired with cord-free junior hoodies—soft brushed interiors that keep their shape after washing.',
    ctaLabel: 'Shop Hoodies',
    productIds: ['cld-701', 'cld-711'],
    category: 'Hoodie',
  },
];

interface LookbookSliderProps {
  products: Product[];
  onSelectProduct: (p: Product) => void;
  onOpenShop: (opts?: { category?: Category }) => void;
}

export const LookbookSlider: React.FC<LookbookSliderProps> = ({
  products,
  onSelectProduct,
  onOpenShop,
}) => {
  const [idx, setIdx] = useState(0);
  const chapter = CHAPTERS[idx];
  const duo = chapter.productIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const prev = () => setIdx((i) => (i - 1 + CHAPTERS.length) % CHAPTERS.length);
  const next = () => setIdx((i) => (i + 1) % CHAPTERS.length);

  return (
    <section
      aria-labelledby="lookbook-heading"
      aria-roledescription="carousel"
      className="bg-sand-100 border-y border-sand-200 py-14 sm:py-16"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2" role="tablist" aria-label="Lookbook slides">
            {CHAPTERS.map((c, i) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={i === idx}
                onClick={() => setIdx(i)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
                  i === idx
                    ? 'bg-ink-900 text-white border-ink-900'
                    : 'bg-white text-ink-700 border-sand-300 hover:border-ink-900'
                }`}
              >
                {c.tag}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous lookbook slide"
              className="w-9 h-9 rounded-full border border-sand-300 bg-white text-ink-900 flex items-center justify-center hover:bg-ink-900 hover:text-white hover:border-ink-900 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next lookbook slide"
              className="w-9 h-9 rounded-full border border-sand-300 bg-white text-ink-900 flex items-center justify-center hover:bg-ink-900 hover:text-white hover:border-ink-900 transition-colors"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          key={chapter.id}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center animate-fade-up"
        >
          <div className="lg:col-span-4 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-500">
              {chapter.eyebrow}
            </p>
            <h2
              id="lookbook-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-ink-900 leading-tight"
            >
              {chapter.title}
            </h2>
            <p className="text-sm text-ink-600 leading-relaxed">{chapter.description}</p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenShop({ category: chapter.category })}
                className="inline-flex items-center gap-2 px-6 py-3 bg-ink-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full hover:bg-ink-700 transition-colors"
              >
                {chapter.ctaLabel}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="pt-2 flex items-center gap-2">
              {CHAPTERS.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Go to ${c.tag}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === idx ? 'w-8 bg-ink-900' : 'w-2.5 bg-sand-300 hover:bg-ink-500'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {duo.map((p) => (
              <article
                key={p.id}
                className="bg-white rounded-xl overflow-hidden border border-sand-200 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(p)}
                  className="group relative aspect-[3/4] w-full overflow-hidden bg-sand-200"
                >
                  <img
                    src={p.image}
                    alt={p.alt}
                    width={p.imageWidth}
                    height={p.imageHeight}
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 text-ink-900 text-[10px] font-bold uppercase tracking-wider rounded">
                    {p.category}
                  </span>
                </button>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-ink-900 truncate">{p.title}</h3>
                    <p className="text-xs text-ink-500 mt-0.5">
                      {formatBDT(p.price)}{' '}
                      <span className="line-through text-ink-400 ml-1">
                        {formatBDT(p.originalPrice)}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(p)}
                    className="px-4 py-2 bg-ink-900 text-white text-xs font-semibold rounded-full shrink-0 hover:bg-ink-700 transition-colors"
                  >
                    Shop
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
