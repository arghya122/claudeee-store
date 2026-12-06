import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import {
  BD_DIVISIONS,
  DB_PATH,
  FREE_DELIVERY_THRESHOLD,
  PROMO_CODES,
  hashPassword,
  hydrateOrder,
  hydrateProduct,
  initDatabase,
  queryAll,
  queryOne,
  runSql,
  saveDb,
  verifyPassword,
} from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';
const SESSION_COOKIE = 'claudeee_sid';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));

// Safe response headers (intentionally allow iframe preview embedding)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Lightweight in-memory rate limiter for write endpoints
const buckets = new Map();
function rateLimit(maxPerMin) {
  return (req, res, next) => {
    const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.ip || 'local';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const rec = buckets.get(key) || { count: 0, resetAt: now + 60_000 };
    if (now > rec.resetAt) {
      rec.count = 0;
      rec.resetAt = now + 60_000;
    }
    rec.count += 1;
    buckets.set(key, rec);
    if (rec.count > maxPerMin) {
      return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
    }
    return next();
  };
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  }
  return out;
}

function getSessionUser(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  const row = queryOne(
    `SELECT u.id, u.name, u.email, u.phone, u.city, u.role, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = ?`,
    [token],
  );
  if (!row) return null;
  if (Date.now() > Number(row.expires_at)) {
    runSql('DELETE FROM sessions WHERE token = ?', [token]);
    saveDb();
    return null;
  }
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    city: row.city,
    role: row.role,
  };
}

function setSessionCookie(req, res, token) {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto']?.toString().toLowerCase() === 'https';
  const flags = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    isHttps ? 'SameSite=None; Secure' : 'SameSite=Lax',
  ];
  res.setHeader('Set-Cookie', flags.join('; '));
}

function clearSessionCookie(req, res) {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto']?.toString().toLowerCase() === 'https';
  const flags = [
    `${SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    isHttps ? 'SameSite=None; Secure' : 'SameSite=Lax',
  ];
  res.setHeader('Set-Cookie', flags.join('; '));
}

function formatDhakaTimestamp() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 16).replace('T', ' ');
  }
}

function formatDhakaDate() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return '05 Dec 2026';
  }
}

function computeTotals(itemsInput, city, promoCodeRaw) {
  if (!Array.isArray(itemsInput) || itemsInput.length === 0) {
    return { error: 'Your shopping bag is empty.' };
  }
  const enriched = [];
  let subtotal = 0;
  let hasFreeShipItem = false;

  for (const raw of itemsInput) {
    const productId = String(raw.productId || '').trim();
    const size = String(raw.size || '').trim();
    const color = String(raw.color || '').trim();
    const qty = Math.floor(Number(raw.quantity || 0));

    if (!productId || !size || qty < 1 || qty > 20) {
      return { error: 'Invalid cart item quantity or size.' };
    }
    const row = queryOne('SELECT * FROM products WHERE id = ?', [productId]);
    if (!row) {
      return { error: `Product "${productId}" is no longer available.` };
    }
    const product = hydrateProduct(row);
    if (!product.sizes.includes(size) || product.outOfStockSizes.includes(size)) {
      return { error: `Size ${size} is unavailable for ${product.title}.` };
    }
    if (product.stockCount < qty) {
      return { error: `Only ${product.stockCount} left in stock for ${product.title}.` };
    }
    subtotal += product.price * qty;
    if (product.freeDelivery) hasFreeShipItem = true;
    enriched.push({
      productId: product.id,
      title: product.title,
      size,
      color: color || product.colors[0]?.name || 'Default',
      quantity: qty,
      price: product.price,
      image: product.image,
    });
  }

  // Case-sensitive promo validation (exact uppercase codes)
  let appliedPromo = null;
  let discount = 0;
  const code = typeof promoCodeRaw === 'string' ? promoCodeRaw.trim() : '';
  if (code) {
    const found = PROMO_CODES[code];
    if (found && subtotal >= found.minOrder) {
      appliedPromo = code;
      if (found.type === 'percent') {
        discount = Math.round((subtotal * found.value) / 100);
      }
    }
  }

  const divInfo = BD_DIVISIONS[city] || BD_DIVISIONS.Sylhet;
  const freeShip =
    subtotal >= FREE_DELIVERY_THRESHOLD ||
    hasFreeShipItem ||
    (appliedPromo && PROMO_CODES[appliedPromo]?.type === 'shipping');
  const shippingFee = freeShip ? 0 : divInfo.shippingFee;
  const total = Math.max(0, subtotal - discount + shippingFee);

  return { enriched, subtotal, discount, shippingFee, total, appliedPromo, divInfo };
}

// ---------------------------------------------------------------------------
// API ROUTES
// ---------------------------------------------------------------------------

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'claudeee-api',
    database: path.basename(DB_PATH),
    counts: {
      products: queryOne('SELECT COUNT(*) AS c FROM products')?.c ?? 0,
      orders: queryOne('SELECT COUNT(*) AS c FROM orders')?.c ?? 0,
      reviews: queryOne('SELECT COUNT(*) AS c FROM reviews')?.c ?? 0,
      subscribers: queryOne('SELECT COUNT(*) AS c FROM subscribers')?.c ?? 0,
      users: queryOne('SELECT COUNT(*) AS c FROM users')?.c ?? 0,
    },
  });
});

// Products
app.get('/api/products', (req, res) => {
  const rows = queryAll('SELECT * FROM products ORDER BY rowid ASC');
  let list = rows.map(hydrateProduct);

  const category = req.query.category?.toString().trim();
  const q = req.query.q?.toString().trim().toLowerCase();
  const maxPrice = Number(req.query.maxPrice);

  if (category && (category === 'Hoodie' || category === 'Jacket')) {
    list = list.filter((p) => p.category === category);
  }
  if (q) {
    list = list.filter((p) =>
      `${p.title} ${p.subtitle} ${p.department} ${p.category} ${p.fabric} ${p.sku}`
        .toLowerCase()
        .includes(q),
    );
  }
  if (Number.isFinite(maxPrice) && maxPrice > 0) {
    list = list.filter((p) => p.price <= maxPrice);
  }

  res.json({ products: list });
});

app.get('/api/products/:id', (req, res) => {
  const row = queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Product not found.' });
  return res.json({ product: hydrateProduct(row) });
});

// Reviews
app.post('/api/products/:id/reviews', rateLimit(20), (req, res) => {
  const row = queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Product not found.' });

  const author = String(req.body?.author || '').trim().slice(0, 60);
  const city = String(req.body?.city || 'Sylhet').trim().slice(0, 40);
  const sizeBought = String(req.body?.sizeBought || 'L').trim().slice(0, 16);
  const comment = String(req.body?.comment || '').trim().slice(0, 600);
  const rating = Math.min(5, Math.max(1, Math.round(Number(req.body?.rating || 5))));

  if (author.length < 2 || comment.length < 3) {
    return res.status(400).json({ error: 'Please enter your name and a short review comment.' });
  }

  const reviewId = `rev-${crypto.randomBytes(4).toString('hex')}`;
  const dateStr = formatDhakaDate();

  runSql(
    `INSERT INTO reviews (id, product_id, author, city, rating, date, size_bought, comment, verified)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    [reviewId, row.id, author, city, rating, dateStr, sizeBought, comment],
  );

  const nextCount = Number(row.review_count) + 1;
  const nextRating = Math.round(((Number(row.rating) * Number(row.review_count) + rating) / nextCount) * 10) / 10;
  runSql('UPDATE products SET rating = ?, review_count = ? WHERE id = ?', [nextRating, nextCount, row.id]);
  saveDb();

  const updated = hydrateProduct(queryOne('SELECT * FROM products WHERE id = ?', [row.id]));
  return res.status(201).json({ product: updated });
});

// Promo code validation (server-side, keeps case-sensitive check)
app.post('/api/promo/validate', (req, res) => {
  const code = String(req.body?.code || '').trim();
  const subtotal = Number(req.body?.subtotal || 0);
  if (!code) return res.status(400).json({ valid: false, message: 'Enter a promo code.' });
  const found = PROMO_CODES[code];
  if (!found) {
    return res.status(400).json({
      valid: false,
      message: 'Invalid code. Try WINTER10, CLAUDEEE5, or FREESHIP.',
    });
  }
  if (subtotal < found.minOrder) {
    return res.status(400).json({
      valid: false,
      message: `${code} requires a minimum bag of ৳${found.minOrder.toLocaleString('en-IN')}.`,
    });
  }
  return res.json({ valid: true, code, label: found.label, ...found });
});

// Create COD Order
app.post('/api/orders', rateLimit(15), (req, res) => {
  const customerName = String(req.body?.customerName || '').trim().slice(0, 80);
  const phone = String(req.body?.phone || '').trim().slice(0, 25);
  const city = String(req.body?.city || 'Sylhet').trim().slice(0, 40);
  const address = String(req.body?.address || '').trim().slice(0, 250);
  const promoCode = req.body?.promoCode ? String(req.body.promoCode).trim() : null;

  if (customerName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (phone.replace(/\D/g, '').length < 10) {
    return res.status(400).json({ error: 'Please enter a valid mobile number.' });
  }
  if (address.length < 5) {
    return res.status(400).json({ error: 'Please enter your complete delivery address.' });
  }
  if (!BD_DIVISIONS[city]) {
    return res.status(400).json({ error: 'Please select a valid Bangladesh division.' });
  }

  const calc = computeTotals(req.body?.items, city, promoCode);
  if (calc.error) {
    return res.status(400).json({ error: calc.error });
  }

  // Generate unique Order ID
  let orderId = '';
  for (let tries = 0; tries < 10; tries++) {
    const candidate = `CLD-26-${Math.floor(2000 + Math.random() * 7999)}`;
    if (!queryOne('SELECT order_id FROM orders WHERE order_id = ?', [candidate])) {
      orderId = candidate;
      break;
    }
  }
  if (!orderId) {
    orderId = `CLD-26-${Date.now().toString().slice(-5)}`;
  }

  const user = getSessionUser(req);
  const placedAt = formatDhakaTimestamp();
  const courier = city === 'Dhaka' ? 'claudeee Rider Fleet' : 'Pathao Parcel Express';
  const eta = `Expected in ${calc.divInfo.eta}`;

  runSql(
    `INSERT INTO orders (
      order_id, user_id, placed_at, customer_name, phone, city, address,
      payment_method, courier, subtotal, discount, shipping_fee, promo_code,
      total, status_step, eta
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'COD', ?, ?, ?, ?, ?, ?, 0, ?)`,
    [
      orderId,
      user?.id || null,
      placedAt,
      customerName,
      phone,
      city,
      address,
      courier,
      calc.subtotal,
      calc.discount,
      calc.shippingFee,
      calc.appliedPromo,
      calc.total,
      eta,
    ],
  );

  for (const it of calc.enriched) {
    runSql(
      `INSERT INTO order_items (order_id, product_id, title, size, color, quantity, price, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderId, it.productId, it.title, it.size, it.color, it.quantity, it.price, it.image],
    );
    runSql('UPDATE products SET stock_count = MAX(0, stock_count - ?) WHERE id = ?', [
      it.quantity,
      it.productId,
    ]);
  }

  saveDb();

  const order = hydrateOrder(queryOne('SELECT * FROM orders WHERE order_id = ?', [orderId]), false);
  return res.status(201).json({ order });
});

// Track Order by ID (public lookup)
app.get('/api/orders/:orderId', (req, res) => {
  const id = String(req.params.orderId || '').trim().toUpperCase();
  const row = queryOne('SELECT * FROM orders WHERE UPPER(order_id) = ?', [id]);
  if (!row) return res.status(404).json({ error: `No order found matching "${id}".` });
  return res.json({ order: hydrateOrder(row, false) });
});

// List signed-in user's orders (or sample IDs hint if guest)
app.get('/api/orders', (req, res) => {
  const user = getSessionUser(req);
  if (!user) {
    const sample = queryAll(
      `SELECT * FROM orders WHERE order_id IN ('CLD-26-1042', 'CLD-26-1088') ORDER BY created_at DESC`,
    ).map((r) => hydrateOrder(r, false));
    return res.json({ orders: sample, isSample: true });
  }
  const rows = queryAll('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [
    user.id,
  ]).map((r) => hydrateOrder(r, false));
  return res.json({ orders: rows, isSample: false });
});

// Auth: Register
app.post('/api/auth/register', rateLimit(15), (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 80);
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 120);
  const password = String(req.body?.password || '');
  const phone = String(req.body?.phone || '').trim().slice(0, 25);
  const city = BD_DIVISIONS[req.body?.city] ? String(req.body.city) : 'Sylhet';

  if (name.length < 2) return res.status(400).json({ error: 'Please enter your full name.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const existing = queryOne('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists. Try signing in.' });
  }

  const userId = `usr-${crypto.randomBytes(6).toString('hex')}`;
  runSql(
    `INSERT INTO users (id, name, email, phone, city, password_hash, role)
     VALUES (?, ?, ?, ?, ?, ?, 'customer')`,
    [userId, name, email, phone, city, hashPassword(password)],
  );

  const token = crypto.randomBytes(32).toString('hex');
  runSql('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', [
    token,
    userId,
    Date.now() + SESSION_TTL_MS,
  ]);
  saveDb();

  setSessionCookie(req, res, token);
  return res.status(201).json({
    user: { id: userId, name, email, phone, city, role: 'customer' },
  });
});

// Auth: Login
app.post('/api/auth/login', rateLimit(20), (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const row = queryOne('SELECT * FROM users WHERE email = ?', [email]);
  if (!row || !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  runSql('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)', [
    token,
    row.id,
    Date.now() + SESSION_TTL_MS,
  ]);
  saveDb();

  setSessionCookie(req, res, token);
  return res.json({
    user: {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      city: row.city,
      role: row.role,
    },
  });
});

// Auth: Logout
app.post('/api/auth/logout', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[SESSION_COOKIE]) {
    runSql('DELETE FROM sessions WHERE token = ?', [cookies[SESSION_COOKIE]]);
    saveDb();
  }
  clearSessionCookie(req, res);
  return res.json({ ok: true });
});

// Auth: Me
app.get('/api/auth/me', (req, res) => {
  const user = getSessionUser(req);
  if (!user) return res.json({ user: null });
  const orders = queryAll('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [
    user.id,
  ]).map((r) => hydrateOrder(r, false));
  return res.json({ user, orders });
});

// Newsletter
app.post('/api/newsletter', rateLimit(15), (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase().slice(0, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const exists = queryOne('SELECT id FROM subscribers WHERE email = ?', [email]);
  if (exists) {
    return res.json({ ok: true, alreadySubscribed: true, message: 'You are already subscribed! Use CLAUDEEE5.' });
  }
  runSql('INSERT INTO subscribers (email) VALUES (?)', [email]);
  saveDb();
  return res.status(201).json({
    ok: true,
    alreadySubscribed: false,
    message: 'Subscribed! Use code CLAUDEEE5 at checkout for 5% off.',
  });
});

// ---------------------------------------------------------------------------
// ADMIN ROUTES (requires authenticated role === 'admin')
// ---------------------------------------------------------------------------

function requireAdmin(req, res, next) {
  const user = getSessionUser(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin sign-in required.' });
  }
  req.adminUser = user;
  return next();
}

app.get('/api/admin/overview', requireAdmin, (req, res) => {
  const orders = queryAll('SELECT * FROM orders ORDER BY created_at DESC, rowid DESC').map((r) =>
    hydrateOrder(r, true),
  );
  const products = queryAll('SELECT * FROM products ORDER BY rowid ASC').map(hydrateProduct);
  const subscribers = queryAll('SELECT id, email, created_at AS createdAt FROM subscribers ORDER BY id DESC');
  const customers = queryAll(
    `SELECT id, name, email, phone, city, role, created_at AS createdAt FROM users ORDER BY created_at DESC`,
  );
  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const pendingOrders = orders.filter((o) => o.statusStep < 3).length;

  res.json({
    stats: {
      totalOrders: orders.length,
      pendingOrders,
      totalRevenue,
      totalSubscribers: subscribers.length,
      totalCustomers: customers.filter((c) => c.role === 'customer').length,
    },
    orders,
    products,
    subscribers,
    customers,
  });
});

app.patch('/api/admin/orders/:orderId', requireAdmin, (req, res) => {
  const id = String(req.params.orderId || '').trim().toUpperCase();
  const row = queryOne('SELECT * FROM orders WHERE UPPER(order_id) = ?', [id]);
  if (!row) return res.status(404).json({ error: 'Order not found.' });

  const step = Math.min(3, Math.max(0, Math.round(Number(req.body?.statusStep ?? row.status_step))));
  const defaultEtas = [
    row.eta,
    'Packed & ready for courier pickup',
    'Out with courier partner',
    `Delivered on ${formatDhakaDate()}`,
  ];
  const eta =
    typeof req.body?.eta === 'string' && req.body.eta.trim()
      ? req.body.eta.trim().slice(0, 80)
      : defaultEtas[step];

  runSql('UPDATE orders SET status_step = ?, eta = ? WHERE order_id = ?', [step, eta, row.order_id]);
  saveDb();

  const updated = hydrateOrder(queryOne('SELECT * FROM orders WHERE order_id = ?', [row.order_id]), true);
  return res.json({ order: updated });
});

app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
  const row = queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Product not found.' });

  const price = Math.max(100, Math.round(Number(req.body?.price ?? row.price)));
  const stockCount = Math.max(0, Math.round(Number(req.body?.stockCount ?? row.stock_count)));

  runSql('UPDATE products SET price = ?, stock_count = ? WHERE id = ?', [price, stockCount, row.id]);
  saveDb();

  return res.json({ product: hydrateProduct(queryOne('SELECT * FROM products WHERE id = ?', [row.id])) });
});

// Unknown API routes return clean JSON 404
app.use('/api', (req, res) => {
  res.status(404).json({ error: `API route ${req.method} ${req.originalUrl} not found.` });
});

// ---------------------------------------------------------------------------
// SERVE BUILT FRONTEND (dist/)
// ---------------------------------------------------------------------------

if (fs.existsSync(DIST_DIR)) {
  app.use(
    '/assets',
    express.static(path.join(DIST_DIR, 'assets'), {
      maxAge: '7d',
      immutable: true,
    }),
  );
  app.use(
    express.static(DIST_DIR, {
      maxAge: 0,
      etag: true,
    }),
  );
  app.use((req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
} else {
  app.use((req, res) => {
    res.status(503).send('Frontend not built yet. Run "npm run build" first.');
  });
}

// Start server
await initDatabase();
app.listen(PORT, HOST, () => {
  console.log(`claudeee full-stack server running at http://${HOST}:${PORT}`);
  console.log(`SQLite database: ${DB_PATH}`);
});
