import { Product, TrackedOrder } from '../types';

export const FREE_DELIVERY_THRESHOLD = 2000;

export const PROMO_CODES: Record<
  string,
  { label: string; type: 'percent' | 'shipping'; value: number; minOrder: number }
> = {
  WINTER10: { label: '10% off Winter Drop', type: 'percent', value: 10, minOrder: 1000 },
  CLAUDEEE5: { label: '5% Welcome Offer', type: 'percent', value: 5, minOrder: 0 },
  FREESHIP: { label: 'Free Nationwide Delivery', type: 'shipping', value: 100, minOrder: 800 },
};

export const POPULAR_SEARCHES = ['Hoodie', 'Jacket', 'Puffer', 'Bomber', 'Fleece', 'Kids Hoodie'];

export const BD_DIVISIONS: { name: string; shippingFee: number; eta: string }[] = [
  { name: 'Dhaka', shippingFee: 60, eta: '24–48 hours' },
  { name: 'Sylhet', shippingFee: 110, eta: '2–3 business days' },
  { name: 'Chattogram', shippingFee: 110, eta: '2–3 business days' },
  { name: 'Rajshahi', shippingFee: 120, eta: '3–4 business days' },
  { name: 'Khulna', shippingFee: 120, eta: '3–4 business days' },
  { name: 'Mymensingh', shippingFee: 110, eta: '2–3 business days' },
  { name: 'Rangpur', shippingFee: 130, eta: '3–4 business days' },
  { name: 'Barishal', shippingFee: 130, eta: '3–4 business days' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'cld-701',
    sku: 'CLD-701',
    slug: 'mens-heavyweight-fleece-hoodie-obsidian',
    title: 'Heavyweight Fleece Hoodie — Obsidian',
    subtitle: 'Brushed Cotton Fleece · Double-Lined Hood',
    department: 'Men',
    category: 'Hoodie',
    price: 1590,
    originalPrice: 2150,
    image: '/images/prod-hoodie-charcoal.webp',
    imageWidth: 900,
    imageHeight: 1200,
    detailImage: '/images/prod-hoodie-charcoal-detail.webp',
    alt: 'South Asian male model wearing claudeee heavyweight charcoal-black fleece pullover hoodie',
    colors: [
      { name: 'Obsidian Charcoal', hex: '#232325' },
      { name: 'Oat Cream', hex: '#DDD6C9' },
      { name: 'Forest Moss', hex: '#38463B' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    fabric: '85% Organic Combed Ring-Spun Cotton, 15% Recycled Poly Fleece',
    fit: 'Relaxed drop-shoulder silhouette. True to size; size down for a closer fit.',
    care: ['Machine wash cold inside out', 'Do not bleach', 'Dry flat in shade', 'Low steam only'],
    description:
      'Cut from thick brushed cotton fleece. Features a structured double-layer hood without noisy eyelets, dense ribbed cuffs that hold shape wash after wash, and a reinforced kangaroo pocket.',
    rating: 4.9,
    reviewCount: 184,
    isNewArrival: true,
    isTopSelling: true,
    isWinterwear: true,
    freeDelivery: false,
    stockCount: 38,
    reviews: [
      {
        id: 'r1',
        author: 'Tanvir Ahmed',
        city: 'Sylhet',
        rating: 5,
        date: '28 Nov 2026',
        sizeBought: 'L',
        comment:
          'Genuine heavyweight feel—kept me warm on late-night rides near Zindabazar. Zero lint shedding after first wash.',
        verified: true,
      },
      {
        id: 'r2',
        author: 'Nafis Chowdhury',
        city: 'Dhaka',
        rating: 5,
        date: '19 Nov 2026',
        sizeBought: 'M',
        comment:
          'Hood actually stands up properly instead of collapsing. Stitching is much cleaner than typical local hoodies.',
        verified: true,
      },
    ],
  },
  {
    id: 'cld-702',
    sku: 'CLD-702',
    slug: 'mens-quilted-bomber-jacket-olive',
    title: 'Quilted Bomber Jacket — Forest Olive',
    subtitle: 'Water-Repellent Matte Shell · Thermal Fill',
    department: 'Men',
    category: 'Jacket',
    price: 2390,
    originalPrice: 3100,
    image: '/images/prod-jacket-olive.webp',
    imageWidth: 900,
    imageHeight: 1200,
    detailImage: '/images/prod-jacket-olive-detail.webp',
    alt: 'Male model wearing claudeee forest-olive matte quilted bomber jacket over white tee',
    colors: [
      { name: 'Forest Olive', hex: '#434C3E' },
      { name: 'Matte Black', hex: '#1B1C1E' },
    ],
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: '100% Matte DWR Nylon-Poly Shell with 180g Recycled Hollow-Fiber Fill',
    fit: 'Tailored regular fit designed to layer easily over a crewneck tee or light knit.',
    care: ['Gentle machine wash cold', 'Fasten zipper before wash', 'Do not iron shell'],
    description:
      'Engineered for crisp Bangladeshi winter evenings without excess weight. Our baffle-quilted bomber pairs a wind-resistant matte exterior with lightweight insulated channels, YKK oxidized metal zipper, and two fleece-lined pockets.',
    rating: 4.8,
    reviewCount: 112,
    isNewArrival: true,
    isTopSelling: true,
    isWinterwear: true,
    freeDelivery: true,
    stockCount: 19,
    reviews: [
      {
        id: 'r3',
        author: 'Mahmudul Hasan',
        city: 'Dhaka',
        rating: 5,
        date: '01 Dec 2026',
        sizeBought: 'L',
        comment:
          'Super lightweight yet really warm. The matte olive color looks way nicer in person.',
        verified: true,
      },
    ],
  },
  {
    id: 'cld-706',
    sku: 'CLD-706',
    slug: 'mens-down-feel-puffer-jacket-jet',
    title: 'Northline Puffer Jacket — Jet Black',
    subtitle: 'High-Loft Winter Insulation · Storm-Neck Collar',
    department: 'Men',
    category: 'Jacket',
    price: 2790,
    originalPrice: 3650,
    image: '/images/prod-puffer-black.webp',
    imageWidth: 545,
    imageHeight: 727,
    detailImage: '/images/hero-winter.webp',
    alt: 'Male model wearing claudeee matte jet black high-loft puffer jacket over cream hoodie',
    colors: [
      { name: 'Jet Black', hex: '#1B1D20' },
      { name: 'Charcoal Slate', hex: '#3B3F44' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    outOfStockSizes: ['XXL'],
    fabric: 'Windproof Matte Ripstop Nylon with Vegan Cloud-Loft Insulation',
    fit: 'Slightly boxy fit built to wear comfortably over heavyweight hoodies.',
    care: ['Spot clean or cold delicate wash', 'Tumble dry low'],
    description:
      'Constructed with oversized thermal baffles, a high stand-up storm collar, internal chest zip pocket, and adjustable hem drawcords to lock in warmth during chilly nights and early-morning fog.',
    rating: 4.9,
    reviewCount: 74,
    isNewArrival: true,
    isTopSelling: true,
    isWinterwear: true,
    freeDelivery: true,
    stockCount: 11,
    reviews: [
      {
        id: 'r7',
        author: 'Sajid Karim',
        city: 'Rajshahi',
        rating: 5,
        date: '02 Dec 2026',
        sizeBought: 'L',
        comment: 'Wore it over a hoodie in morning fog—seriously warm and clean matte finish.',
        verified: true,
      },
    ],
  },
  {
    id: 'cld-711',
    sku: 'CLD-711',
    slug: 'kids-boys-cozy-fleece-hoodie-ochre',
    title: 'Junior Cozy Fleece Hoodie — Ochre Gold',
    subtitle: 'Skin-Soft Brushed Cotton · Ages 5–12',
    department: 'Kids',
    category: 'Hoodie',
    price: 849,
    originalPrice: 1150,
    image: '/images/prod-kids-mustard.webp',
    imageWidth: 530,
    imageHeight: 707,
    detailImage: '',
    alt: 'South Asian boy smiling wearing claudeee warm ochre mustard fleece pullover hoodie',
    colors: [
      { name: 'Ochre Gold', hex: '#C07F31' },
      { name: 'Terracotta Rust', hex: '#BD563C' },
    ],
    sizes: ['5–6Y', '7–8Y', '9–10Y', '11–12Y'],
    fabric: '100% Combed Cotton Loopback Fleece (Cord-Free Safe Hood)',
    fit: 'Play-friendly roomy fit with soft stretch cuffs.',
    care: ['Machine wash cold with gentle detergent', 'Tumble dry low'],
    description:
      'Built with child safety in mind—no dangling drawstrings around the hood. Ultra-soft combed cotton fleece keeps kids cozy on cool school mornings without overheating.',
    rating: 4.9,
    reviewCount: 89,
    isNewArrival: true,
    isTopSelling: false,
    isWinterwear: true,
    freeDelivery: false,
    stockCount: 29,
    reviews: [
      {
        id: 'r12',
        author: 'Sadia Afrin',
        city: 'Dhaka',
        rating: 5,
        date: '25 Nov 2026',
        sizeBought: '9–10Y',
        comment: 'Love that it has no drawstrings for school safety. My son wears it every day.',
        verified: true,
      },
    ],
  },
  {
    id: 'cld-712',
    sku: 'CLD-712',
    slug: 'kids-girls-cozy-fleece-hoodie-terracotta',
    title: 'Junior Cozy Fleece Hoodie — Terracotta',
    subtitle: 'Skin-Soft Brushed Cotton · Ages 5–12',
    department: 'Kids',
    category: 'Hoodie',
    price: 799,
    originalPrice: 1090,
    image: '/images/prod-kids-terracotta.webp',
    imageWidth: 530,
    imageHeight: 707,
    detailImage: '',
    alt: 'South Asian girl smiling wearing claudeee terracotta rust fleece pullover hoodie',
    colors: [
      { name: 'Terracotta Rust', hex: '#BD563C' },
      { name: 'Ochre Gold', hex: '#C07F31' },
    ],
    sizes: ['5–6Y', '7–8Y', '9–10Y', '11–12Y'],
    fabric: '100% Combed Cotton Loopback Fleece (Cord-Free Safe Hood)',
    fit: 'Relaxed comfortable fit with deep front hand-warmer pocket.',
    care: ['Machine wash cold', 'Dry in shade'],
    description:
      'Warm muted terracotta shade paired with itch-free interior brushing and reinforced double-needle seams. Pre-shrunk so sizing stays reliable all winter season.',
    rating: 4.9,
    reviewCount: 77,
    isNewArrival: true,
    isTopSelling: true,
    isWinterwear: true,
    freeDelivery: false,
    stockCount: 31,
    reviews: [
      {
        id: 'r13',
        author: 'Sabina Yasmin',
        city: 'Sylhet',
        rating: 5,
        date: '29 Nov 2026',
        sizeBought: '7–8Y',
        comment: 'Matches my son’s ochre hoodie nicely. Fast delivery to Ambarkhana in 2 days.',
        verified: true,
      },
    ],
  },
];

export const SAMPLE_ORDERS: TrackedOrder[] = [
  {
    orderId: 'CLD-26-1042',
    placedAt: '03 Dec 2026, 4:15 PM',
    customerName: 'Tanvir Ahmed',
    city: 'Sylhet',
    address: 'House 14, Block B, Shahjalal Upashahar, Sylhet',
    paymentMethod: 'COD',
    courier: 'Pathao Parcel Express',
    total: 1700,
    statusStep: 2,
    eta: 'Expected Tomorrow by 6:00 PM',
    items: [
      {
        title: 'Heavyweight Fleece Hoodie — Obsidian',
        size: 'L',
        color: 'Obsidian Charcoal',
        quantity: 1,
        price: 1590,
        image: '/images/prod-hoodie-charcoal.webp',
      },
    ],
  },
  {
    orderId: 'CLD-26-1088',
    placedAt: '01 Dec 2026, 11:20 AM',
    customerName: 'Mahmudul Hasan',
    city: 'Dhaka',
    address: 'Flat 5B, Road 7, Dhanmondi, Dhaka',
    paymentMethod: 'COD',
    courier: 'claudeee Rider Fleet',
    total: 2390,
    statusStep: 3,
    eta: 'Delivered on 02 Dec 2026',
    items: [
      {
        title: 'Quilted Bomber Jacket — Forest Olive',
        size: 'L',
        color: 'Forest Olive',
        quantity: 1,
        price: 2390,
        image: '/images/prod-jacket-olive.webp',
      },
    ],
  },
];

export const SIZE_CHARTS = {
  adult: [
    { size: 'XS', chest: '36"', length: '26"', shoulder: '16.5"' },
    { size: 'S', chest: '38"', length: '27"', shoulder: '17.2"' },
    { size: 'M', chest: '40"', length: '28"', shoulder: '18.0"' },
    { size: 'L', chest: '42"', length: '29"', shoulder: '18.8"' },
    { size: 'XL', chest: '44"', length: '30"', shoulder: '19.6"' },
    { size: 'XXL', chest: '46"', length: '31"', shoulder: '20.5"' },
  ],
  kids: [
    { size: '5–6Y', chest: '28"', length: '19"', shoulder: '12.5"' },
    { size: '7–8Y', chest: '30"', length: '20.5"', shoulder: '13.5"' },
    { size: '9–10Y', chest: '32"', length: '22"', shoulder: '14.5"' },
    { size: '11–12Y', chest: '34.5"', length: '23.5"', shoulder: '15.5"' },
  ],
};

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString('en-IN')}`;
}

export function getDiscountPercent(price: number, originalPrice: number): number {
  if (originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}
