import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Category } from '../types';

interface CategoryRailProps {
  onSelect: (opts: { category?: Category }) => void;
}

const CATEGORIES: {
  title: string;
  caption: string;
  image: string;
  alt: string;
  category: Category;
}[] = [
  {
    title: 'Hoodies',
    caption: 'Brushed Cotton Fleece · 3 Styles',
    image: '/images/prod-hoodie-charcoal.webp',
    alt: 'Model wearing charcoal black heavyweight fleece hoodie',
    category: 'Hoodie',
  },
  {
    title: 'Jackets',
    caption: 'Matte Puffers & Quilted Bombers · 2 Styles',
    image: '/images/prod-jacket-olive.webp',
    alt: 'Model wearing forest olive matte quilted bomber jacket',
    category: 'Jacket',
  },
];

export const CategoryRail: React.FC<CategoryRailProps> = ({ onSelect }) => {
  return (
    <section aria-labelledby="cat-rail-heading" className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      <div className="flex items-end justify-between mb-7 gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-400">
            Winter Essentials
          </p>
          <h2 id="cat-rail-heading" className="font-display text-2xl sm:text-3xl font-bold text-ink-900 mt-1">
            Shop by Category
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onSelect({})}
          className="text-xs font-semibold uppercase tracking-wider text-ink-800 border-b border-ink-900 pb-0.5 hover:text-terracotta hover:border-terracotta transition-colors shrink-0"
        >
          View All
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.title}
            type="button"
            onClick={() => onSelect({ category: cat.category })}
            className="group relative aspect-[4/3] sm:aspect-[5/4] rounded-xl overflow-hidden bg-sand-200 text-left"
          >
            <img
              src={cat.image}
              alt={cat.alt}
              width={900}
              height={1200}
              loading="lazy"
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                  {cat.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/85 mt-1">{cat.caption}</p>
              </div>
              <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-sm text-white flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-ink-900 transition-colors">
                <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
