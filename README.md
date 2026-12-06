# claudeee — Full-Stack Clothing Storefront

Full-stack Bangladesh winter clothing storefront (**Hoodies & Jackets**, **Cash on Delivery**) powered by:
- **Frontend:** React 18, TypeScript, Tailwind CSS, Vite 6
- **Backend:** Node.js, Express 5, SQLite (`sql.js` — pure WASM, no native build tools required)

## Quick Start (Local or Server)

```bash
npm install
npm run build
npm start
```

Open `http://localhost:4173` (or set `PORT=3000`). The SQLite database auto-creates and seeds at `server/claudeee.sqlite` on first run.

## Environment Variables (Optional)
- `PORT` — HTTP port (default: `4173`)
- `DB_PATH` — Custom path to SQLite file (default: `server/claudeee.sqlite`)
- `ADMIN_EMAIL` — Seeded admin login email (default: `admin@claudeee.com`)
- `ADMIN_PASSWORD` — Seeded admin password (default: `admin123` — **change before going live!**)

## API Endpoints
- `GET /api/health` — Server & database status
- `GET /api/products` & `GET /api/products/:id` — Product catalog & reviews
- `POST /api/products/:id/reviews` — Save customer review & recalculate rating
- `POST /api/promo/validate` — Validate promo code (`WINTER10`, `CLAUDEEE5`, `FREESHIP`)
- `POST /api/orders` — Create COD order with server-calculated totals & stock deduction
- `GET /api/orders/:orderId` — Public order tracking lookup
- `GET /api/orders` — Current user's order history
- `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me`
- `POST /api/newsletter` — Save subscriber email
- `GET /api/admin/overview` · `PATCH /api/admin/orders/:orderId` · `PATCH /api/admin/products/:id` *(admin role required)*

## Hosting (Full-Stack with Backend)
Static hosts like Netlify Drop only host HTML/CSS/JS. To run the Node.js + SQLite backend live with a shareable `https://` link:
- **Render (Free Web Service):** Upload/push this folder to GitHub → New Web Service → Build: `npm install && npm run build` → Start: `npm start` *(attach a persistent disk or swap `server/db.js` to Postgres/Turso if you need data to survive free-tier restarts)*.
- **Railway / Fly.io / VPS:** Same commands (`npm install && npm run build && npm start`).
