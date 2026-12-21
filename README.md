# YAMRAJ Storefront

A responsive premium Indian occasionwear storefront with product discovery, product detail pages, browser-saved bag and wishlist, a SQLite catalog and order database, cash-on-delivery order capture, and a protected admin dashboard.

The brand, catalogue, prices, and stock seeded on first run are **demo content** for this implementation. Replace them with authorized brand copy, product details, and inventory before operating a real shop. Product photography references Unsplash image URLs; use images you are authorized to publish for production.

## Requirements

- Node.js 22.13 or newer (uses the built-in `node:sqlite` module)
- Playwright is used for browser verification (`npm install`)

## Run locally

```powershell
npm start
```

Open `http://localhost:3000`. Data persists in `data/store.sqlite`, created on first launch.

To preview the static production build separately, build first and then run:

```powershell
$env:PUBLIC_BASE_PATH = '/yamrajproject'
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Open `http://127.0.0.1:4173/yamrajproject/`. This preview serves static files only; it does not start or connect the Node/SQLite API.

## Static frontend build

`npm run build` writes the public frontend into `dist/`. For the GitHub Pages project site, set `PUBLIC_BASE_PATH=/yamrajproject`; the deployment workflow gets this path from GitHub Pages metadata. The build prefixes static assets and app navigation with the repository path. A `404.html` redirect restores client-side routes after a direct visit or refresh.

When the API is not connected, the storefront labels itself as a preview and loads clearly identified sample catalogue data. Bag and wishlist browsing remain available, while checkout and API actions report that store services are offline instead of pretending an order succeeded. GitHub Pages serves static files only: it does not run `server.js` or SQLite. Full ordering, inventory, admin, newsletter and contact handling need the existing Node/SQLite backend hosted separately and configured with an API URL and appropriate cross-origin access.

## Admin dashboard

Set a private admin password and a persistent session secret before starting the server. Do not commit either value.

```powershell
$env:ADMIN_PASSWORD = 'use-a-long-private-password'
$env:SESSION_SECRET = 'use-a-long-random-secret'
npm start
```

Visit `http://localhost:3000/admin` and sign in as `admin`. If `ADMIN_PASSWORD` is absent, admin sign-in remains disabled. The app stores a scrypt password hash and uses an HTTP-only, SameSite session cookie. `SESSION_SECRET` should remain stable across restarts to retain sessions.

## Storefront behavior

- Shop, new arrivals, best sellers, collections, search, category, price, and sort views
- Product detail with image gallery, sizes, quantity and stock-aware add to bag
- Local-storage guest bag/wishlist; signed-in bag and wishlist persist in SQLite
- Customer registration/login, profile, addresses, account-scoped orders and customization history
- Checkout recomputes subtotal/coupon/tax/shipping on the server and records COD orders transactionally
- Newsletter email subscriptions are stored in SQLite
- Contact form validates and stores messages locally, but is not connected to an email service
- Admin overview, product/category management, image uploads, per-variant inventory, orders, banners, coupons and returns review
- Policy pages disclose the current demo limitations

## Integrations not configured

There is no online payment provider, email delivery, carrier/fulfilment integration, external identity provider, or deployed database service configured. Checkout records a cash-on-delivery order in local SQLite only and does not charge a payment method. Contact form acknowledgement does not send email. Tax and shipping values are configurable estimates and remain unverified. Admin access is one configured admin identity, not a multi-role staff system.
# Backend deployment (Railway Free)

The Node server uses the built-in `node:sqlite` module and stores customization uploads beside the configured database. Railway is the current low-cost option that can run this existing server without converting it to a Worker API. Its Free plan currently includes usage credits and one 0.5 GB persistent volume; services may sleep while idle. Confirm the current limits in the [Railway pricing page](https://railway.com/pricing) before creating a service.

1. Deploy this repository as a Railway service. The included `railway.json` selects `npm start` and checks `/api/health`.
2. Attach a persistent volume mounted at `/data` (the free allowance is 0.5 GB).
3. Add these service variables in Railway's private variable settings:
   - `NODE_ENV=production`
   - `DB_PATH=/data/store.sqlite`
   - `FRONTEND_ORIGIN=https://jitendersainik2006-ops.github.io`
   - `ADMIN_PASSWORD` set to a unique long password
   - `SESSION_SECRET` set to a separate random secret
4. Wait for the service health check to pass, then set the public service URL (without a trailing slash) as the GitHub repository variable `YAMRAJ_API_BASE`. This is a public API origin, not a secret.
5. Rerun the Pages workflow. The frontend sends API requests to that URL. Production session cookies use `SameSite=None; Secure` so cross-origin requests from GitHub Pages can include them.

Do not commit production passwords, session secrets, customer uploads, or a live database. Password recovery and email delivery remain unavailable until a verified email service is configured. Checkout records orders as payment due on delivery; no online payment provider is configured.

## Local implementation status

- Account APIs support registration, sign-in, profile, saved addresses, account-scoped order history, and SQLite-backed cart/wishlist state. Password recovery remains unavailable without verified email delivery.
- Customization requests save private reference files outside the public directory with restrictive file permissions. Admins can set status, a ₹1,500–₹30,000 quote, and a customer-visible update.
- COD creates a local SQLite order and decrements non-demo per-size inventory inside a write transaction. Coupon quotes, configurable tax/shipping, return review, banners, variant inventory, and product-image uploads are implemented locally; rates are unverified, refunds and fulfilment are manual, and no provider is contacted.
- API origin enforcement and SQLite-backed request/login rate limits are implemented. Multi-process behavior is covered by the local test suite. Configure trusted proxy handling only when the actual reverse-proxy setup is known; production abuse monitoring and backup/recovery still need deployment-specific validation.
- Production startup requires `SESSION_SECRET`, `ADMIN_PASSWORD`, and an exact HTTPS `FRONTEND_ORIGIN`.
- The 500 fashion and 120 fashion-adjacent records are generated demo concepts. Across the full sample catalogue, only 28 image IDs are used; prices, descriptions, sizes, availability and imagery are not supplier-verified.
