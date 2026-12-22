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
- Admin overview, seven permission-scoped staff roles, staff access management, audit log, product/category management, image uploads, per-variant inventory, orders, banners, coupons and returns review
- Supplier application/login, private business and identity evidence, manual review, product submissions/approval, supplier inventory and privacy-reduced fulfilment lines
- Policy pages disclose the current demo limitations

## Integrations not configured

Online payment, carrier/fulfilment, transactional email and hosted identity are not configured. Checkout records COD orders in SQLite and does not charge a payment method. Contact form acknowledgement does not send email. Tax and flat shipping values are environment-configured estimates, marked unverified, and are not provider rates. Admin RBAC and supplier review are implemented locally, but require operator credentials and manual review of genuine evidence.
# Backend deployment architecture (not deployed)

The Node server uses built-in `node:sqlite` and stores private customization and supplier evidence beside the configured database. Railway is a candidate for one backend instance with persistent storage; this project has not been connected or deployed. Railway currently lists Free at $0 with $5 monthly usage credits, up to 0.5 GB volume and services that sleep while idle. This is not an always-on availability guarantee. Recheck [Railway pricing](https://railway.com/pricing) and [volume limits](https://docs.railway.com/volumes/reference) before account setup. Do not upgrade without owner approval.

1. Deploy this repository as a Railway service. The included `railway.json` selects `npm start` and checks `/api/health`.
2. Attach a persistent volume mounted at `/data` (the free allowance is 0.5 GB).
3. Add these service variables in Railway's private variable settings:
   - `NODE_ENV=production`
   - `DB_PATH=/data/store.sqlite`
   - `FRONTEND_ORIGIN=https://jitendersainik2006-ops.github.io`
   - `ADMIN_PASSWORD` set to a unique long password
   - `SESSION_SECRET` set to a separate random secret
4. Configure an HTTPS public service domain and exact `FRONTEND_ORIGIN=https://jitendersainik2006-ops.github.io`. GitHub Pages and a separate backend are cross-site; browser third-party-cookie restrictions can prevent `SameSite=None` sessions. Before production, test sign-in on target browsers and select a same-site custom domain/reverse proxy or a secure token-based session architecture if required.
5. Set the public API origin (without a trailing slash) as GitHub repository variable `YAMRAJ_API_BASE` only during a later approved deployment. It is public configuration, not a secret.

Keep SQLite on a local persistent disk with one active writer. Do not run multiple replicas or place SQLite on an unreliable network filesystem. SQLite rate limits share state only among processes using the same database file. They are not a distributed limiter for horizontal scaling. Persist private uploads and arrange off-host backups.

Do not commit passwords, session secrets, customer or supplier uploads, backups, or a live database. Password reset tokens are hashed, short-lived and single-use, but delivery remains pending without a configured email provider. COD is the only checkout payment path; no online provider is configured.

## Local implementation status

- Account APIs support registration, sign-in, profile, saved addresses, account-scoped order history, and SQLite-backed cart/wishlist state. Password reset token generation/consumption is implemented; sending reset links is pending email configuration.
- Customization requests save private reference files outside the public directory with restrictive file permissions. Admins can set status, a ₹1,500–₹30,000 quote, and a customer-visible update.
- COD creates a local SQLite order and decrements non-demo per-size inventory inside a write transaction. Coupon quotes, configurable tax/shipping, return review, banners, variant inventory, and product-image uploads are implemented locally; rates are unverified, refunds and fulfilment are manual, and no provider is contacted.
- API origin enforcement and SQLite-backed rate limits are implemented and process-sharing is tested. Configure proxy trust only for the actual host. Production abuse monitoring and host backup scheduling still need validation.
- Admin operations, supplier verification and order/return/fulfilment transitions are authorized server-side. Supplier evidence and image rights are manually reviewed declarations, not automatic verification or legal certification.
- Local consistent SQLite backup/restore commands are tested in an isolated database. See [production operations](docs/production-operations.md); restore refuses to overwrite an existing or configured active database.
- Production startup requires `SESSION_SECRET`, `ADMIN_PASSWORD`, and an exact HTTPS `FRONTEND_ORIGIN`.
- The 500 fashion and 120 fashion-adjacent records are generated demo concepts. Across the full sample catalogue, only 28 image IDs are used; prices, descriptions, sizes, availability and imagery are not supplier-verified.

See [production operations and provider setup](docs/production-operations.md) for owner setup, payment/shipping/email blockers, backup steps and security limitations.
