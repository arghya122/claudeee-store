import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import initSqlJs from 'sql.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'claudeee.sqlite');

export const FREE_DELIVERY_THRESHOLD = 2000;

export const PROMO_CODES = {
  WINTER10: { label: '10% off Winter Drop', type: 'percent', value: 10, minOrder: 1000 },
  CLAUDEEE5: { label: '5% Welcome Offer', type: 'percent', value: 5, minOrder: 0 },
  FREESHIP: { label: 'Free Nationwide Delivery', type: 'shipping', value: 100, minOrder: 800 },
};

export const BD_DIVISIONS = {
  Dhaka: { shippingFee: 60, eta: '24–48 hours' },
  Sylhet: { shippingFee: 110, eta: '2–3 business days' },
  Chattogram: { shippingFee: 110, eta: '2–3 business days' },
  Rajshahi: { shippingFee: 120, eta: '3–4 business days' },
  Khulna: { shippingFee: 120, eta: '3–4 business days' },
  Mymensingh: { shippingFee: 110, eta: '2–3 business days' },
  Rangpur: { shippingFee: 130, eta: '3–4 business days' },
  Barishal: { shippingFee: 130, eta: '3–4 business days' },
};

const SEED_PRODUCTS = [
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
    outOfStockSizes: [],
    fabric: '85% Organic Combed Ring-Spun Cotton, 15% Recycled Poly Fleece',
    fit: 'Relaxed drop-shoulder silhouette. True to size; size down for a closer fit.',
    care: ['Machine wash cold inside out', 'Do not bleach', 'Dry flat in shade', 'Low steam only'],
    description:
      'Cut from thick brushed cotton fleece. Features a structured double-layer hood without noisy eyelets, dense ribbed cuffs that hold shape wash after wash, and a reinforced kangaroo pocket.',
    rating: 4.9,
    reviewCount: 184,
    isNewArrival: 1,
    isTopSelling: 1,
    isWinterwear: 1,
    freeDelivery: 0,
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
        verified: 1,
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
        verified: 1,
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
    outOfStockSizes: [],
    fabric: '100% Matte DWR Nylon-Poly Shell with 180g Recycled Hollow-Fiber Fill',
    fit: 'Tailored regular fit designed to layer easily over a crewneck tee or light knit.',
    care: ['Gentle machine wash cold', 'Fasten zipper before wash', 'Do not iron shell'],
    description:
      'Engineered for crisp Bangladeshi winter evenings without excess weight. Our baffle-quilted bomber pairs a wind-resistant matte exterior with lightweight insulated channels, YKK oxidized metal zipper, and two fleece-lined pockets.',
    rating: 4.8,
    reviewCount: 112,
    isNewArrival: 1,
    isTopSelling: 1,
    isWinterwear: 1,
    freeDelivery: 1,
    stockCount: 19,
    reviews: [
      {
        id: 'r3',
        author: 'Mahmudul Hasan',
        city: 'Dhaka',
        rating: 5,
        date: '01 Dec 2026',
        sizeBought: 'L',
        comment: 'Super lightweight yet really warm. The matte olive color looks way nicer in person.',
        verified: 1,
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
    isNewArrival: 1,
    isTopSelling: 1,
    isWinterwear: 1,
    freeDelivery: 1,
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
        verified: 1,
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
    outOfStockSizes: [],
    fabric: '100% Combed Cotton Loopback Fleece (Cord-Free Safe Hood)',
    fit: 'Play-friendly roomy fit with soft stretch cuffs.',
    care: ['Machine wash cold with gentle detergent', 'Tumble dry low'],
    description:
      'Built with child safety in mind—no dangling drawstrings around the hood. Ultra-soft combed cotton fleece keeps kids cozy on cool school mornings without overheating.',
    rating: 4.9,
    reviewCount: 89,
    isNewArrival: 1,
    isTopSelling: 0,
    isWinterwear: 1,
    freeDelivery: 0,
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
        verified: 1,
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
    outOfStockSizes: [],
    fabric: '100% Combed Cotton Loopback Fleece (Cord-Free Safe Hood)',
    fit: 'Relaxed comfortable fit with deep front hand-warmer pocket.',
    care: ['Machine wash cold', 'Dry in shade'],
    description:
      'Warm muted terracotta shade paired with itch-free interior brushing and reinforced double-needle seams. Pre-shrunk so sizing stays reliable all winter season.',
    rating: 4.9,
    reviewCount: 77,
    isNewArrival: 1,
    isTopSelling: 1,
    isWinterwear: 1,
    freeDelivery: 0,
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
        verified: 1,
      },
    ],
  },
];

const SEED_ORDERS = [
  {
    orderId: 'CLD-26-1042',
    placedAt: '03 Dec 2026, 4:15 PM',
    customerName: 'Tanvir Ahmed',
    phone: '01712-345678',
    city: 'Sylhet',
    address: 'House 14, Block B, Shahjalal Upashahar, Sylhet',
    paymentMethod: 'COD',
    courier: 'Pathao Parcel Express',
    subtotal: 1590,
    discount: 0,
    shippingFee: 110,
    promoCode: null,
    total: 1700,
    statusStep: 2,
    eta: 'Expected Tomorrow by 6:00 PM',
    items: [
      {
        productId: 'cld-701',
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
    phone: '01819-654321',
    city: 'Dhaka',
    address: 'Flat 5B, Road 7, Dhanmondi, Dhaka',
    paymentMethod: 'COD',
    courier: 'claudeee Rider Fleet',
    subtotal: 2390,
    discount: 0,
    shippingFee: 0,
    promoCode: null,
    total: 2390,
    statusStep: 3,
    eta: 'Delivered on 02 Dec 2026',
    items: [
      {
        productId: 'cld-702',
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

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

let db = null;

export function saveDb() {
  if (!db) return;
  const data = db.export();
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, Buffer.from(data));
  fs.renameSync(tmpPath, DB_PATH);
}

export function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    return rows;
  } finally {
    stmt.free();
  }
}

export function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows[0] || null;
}

export function runSql(sql, params = []) {
  db.run(sql, params);
}

export async function initDatabase() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuf = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuf);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT NOT NULL,
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      department TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      original_price INTEGER NOT NULL,
      image TEXT NOT NULL,
      image_width INTEGER NOT NULL,
      image_height INTEGER NOT NULL,
      detail_image TEXT NOT NULL DEFAULT '',
      alt TEXT NOT NULL,
      colors_json TEXT NOT NULL,
      sizes_json TEXT NOT NULL,
      oos_json TEXT NOT NULL DEFAULT '[]',
      fabric TEXT NOT NULL,
      fit TEXT NOT NULL,
      care_json TEXT NOT NULL,
      description TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 5.0,
      review_count INTEGER NOT NULL DEFAULT 0,
      is_new_arrival INTEGER NOT NULL DEFAULT 1,
      is_top_selling INTEGER NOT NULL DEFAULT 0,
      is_winterwear INTEGER NOT NULL DEFAULT 1,
      free_delivery INTEGER NOT NULL DEFAULT 0,
      stock_count INTEGER NOT NULL DEFAULT 20,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      author TEXT NOT NULL,
      city TEXT NOT NULL,
      rating INTEGER NOT NULL,
      date TEXT NOT NULL,
      size_bought TEXT NOT NULL,
      comment TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT 'Sylhet',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      order_id TEXT PRIMARY KEY,
      user_id TEXT,
      placed_at TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL,
      address TEXT NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'COD',
      courier TEXT NOT NULL,
      subtotal INTEGER NOT NULL DEFAULT 0,
      discount INTEGER NOT NULL DEFAULT 0,
      shipping_fee INTEGER NOT NULL DEFAULT 0,
      promo_code TEXT,
      total INTEGER NOT NULL,
      status_step INTEGER NOT NULL DEFAULT 0,
      eta TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      title TEXT NOT NULL,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      price INTEGER NOT NULL,
      image TEXT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  let dirty = false;

  // Seed products once
  const prodCount = queryOne('SELECT COUNT(*) AS c FROM products')?.c ?? 0;
  if (prodCount === 0) {
    for (const p of SEED_PRODUCTS) {
      runSql(
        `INSERT INTO products (
          id, sku, slug, title, subtitle, department, category, price, original_price,
          image, image_width, image_height, detail_image, alt, colors_json, sizes_json,
          oos_json, fabric, fit, care_json, description, rating, review_count,
          is_new_arrival, is_top_selling, is_winterwear, free_delivery, stock_count
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.sku,
          p.slug,
          p.title,
          p.subtitle,
          p.department,
          p.category,
          p.price,
          p.originalPrice,
          p.image,
          p.imageWidth,
          p.imageHeight,
          p.detailImage,
          p.alt,
          JSON.stringify(p.colors),
          JSON.stringify(p.sizes),
          JSON.stringify(p.outOfStockSizes),
          p.fabric,
          p.fit,
          JSON.stringify(p.care),
          p.description,
          p.rating,
          p.reviewCount,
          p.isNewArrival,
          p.isTopSelling,
          p.isWinterwear,
          p.freeDelivery,
          p.stockCount,
        ],
      );
      for (const r of p.reviews) {
        runSql(
          `INSERT INTO reviews (id, product_id, author, city, rating, date, size_bought, comment, verified)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [r.id, p.id, r.author, r.city, r.rating, r.date, r.sizeBought, r.comment, r.verified],
        );
      }
    }
    dirty = true;
  }

  // Seed sample orders once
  const ordCount = queryOne('SELECT COUNT(*) AS c FROM orders')?.c ?? 0;
  if (ordCount === 0) {
    for (const o of SEED_ORDERS) {
      runSql(
        `INSERT INTO orders (
          order_id, user_id, placed_at, customer_name, phone, city, address,
          payment_method, courier, subtotal, discount, shipping_fee, promo_code,
          total, status_step, eta
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          o.orderId,
          null,
          o.placedAt,
          o.customerName,
          o.phone,
          o.city,
          o.address,
          o.paymentMethod,
          o.courier,
          o.subtotal,
          o.discount,
          o.shippingFee,
          o.promoCode,
          o.total,
          o.statusStep,
          o.eta,
        ],
      );
      for (const it of o.items) {
        runSql(
          `INSERT INTO order_items (order_id, product_id, title, size, color, quantity, price, image)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [o.orderId, it.productId, it.title, it.size, it.color, it.quantity, it.price, it.image],
        );
      }
    }
    dirty = true;
  }

  // Seed default admin account once
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@claudeee.com').toLowerCase();
  const existingAdmin = queryOne('SELECT id FROM users WHERE email = ?', [adminEmail]);
  if (!existingAdmin) {
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
    runSql(
      `INSERT INTO users (id, name, email, phone, city, password_hash, role)
       VALUES (?, ?, ?, ?, ?, ?, 'admin')`,
      ['usr-admin', 'Store Admin', adminEmail, '01711-000001', 'Sylhet', hashPassword(adminPass)],
    );
    dirty = true;
  }

  if (dirty || !fs.existsSync(DB_PATH)) {
    saveDb();
  }
}

export function hydrateProduct(row) {
  if (!row) return null;
  const reviews = queryAll(
    `SELECT id, author, city, rating, date, size_bought AS sizeBought, comment, verified
     FROM reviews WHERE product_id = ? ORDER BY created_at DESC, rowid DESC`,
    [row.id],
  ).map((r) => ({ ...r, verified: Boolean(r.verified) }));

  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    department: row.department,
    category: row.category,
    price: Number(row.price),
    originalPrice: Number(row.original_price),
    image: row.image,
    imageWidth: Number(row.image_width),
    imageHeight: Number(row.image_height),
    detailImage: row.detail_image || '',
    alt: row.alt,
    colors: JSON.parse(row.colors_json),
    sizes: JSON.parse(row.sizes_json),
    outOfStockSizes: JSON.parse(row.oos_json || '[]'),
    fabric: row.fabric,
    fit: row.fit,
    care: JSON.parse(row.care_json),
    description: row.description,
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    isNewArrival: Boolean(row.is_new_arrival),
    isTopSelling: Boolean(row.is_top_selling),
    isWinterwear: Boolean(row.is_winterwear),
    freeDelivery: Boolean(row.free_delivery),
    stockCount: Number(row.stock_count),
    reviews,
  };
}

export function hydrateOrder(row, includePhone = false) {
  if (!row) return null;
  const items = queryAll(
    `SELECT product_id AS productId, title, size, color, quantity, price, image
     FROM order_items WHERE order_id = ? ORDER BY id ASC`,
    [row.order_id],
  ).map((it) => ({
    ...it,
    quantity: Number(it.quantity),
    price: Number(it.price),
  }));

  const out = {
    orderId: row.order_id,
    placedAt: row.placed_at,
    customerName: row.customer_name,
    city: row.city,
    address: row.address,
    paymentMethod: 'COD',
    courier: row.courier,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    shippingFee: Number(row.shipping_fee),
    promoCode: row.promo_code || null,
    total: Number(row.total),
    statusStep: Number(row.status_step),
    eta: row.eta,
    items,
  };
  if (includePhone) out.phone = row.phone || '';
  return out;
}
