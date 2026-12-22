# Production operations and integration readiness

This is an implementation and owner-setup checklist. It does not mean a provider or host is connected, tested, or approved. Do not place customer records, real supplier evidence, or live credentials in development test databases.

## Current operating boundary

- The API uses Node.js `node:sqlite` and a filesystem for private uploads. Use one active backend instance on persistent local storage. Do not horizontally scale this SQLite configuration.
- The UI can be built for GitHub Pages, but Pages does not host the API, SQLite, or private files.
- Checkout supports COD order creation only. Shipping/tax are configured flat estimates with `verified:false`; no courier serviceability or delivery promise is returned.
- Supplier sign-up, private business/identity documents, manual verification, product review, supplier-specific stock, and privacy-limited supplier order lines exist. Supplier-provided image permissions, regional provenance and business documents are declarations/evidence for manual human review; software cannot certify authenticity or legal rights.
- Admin roles are enforced in the API; the configured first `ADMIN_PASSWORD` creates/sets the initial super admin. Staff passwords are long, scrypt-hashed, and admin sessions are revocable. Protect the initial admin credentials and establish a separate recovery procedure before launch.
- Returns are local review records. “Refund recorded” requires a manually supplied reference and does not initiate or verify a bank/payment transfer. Carrier pickup, AWB and tracking are not connected.
- Request and login limiting is SQLite-backed. It is shared between processes attached to the same database file but is not a distributed limiter. No host-level abuse alerts, WAF, or external monitoring is configured.

## Secret environment inventory

Set secrets in the hosting provider's private environment-variable manager. Keep values out of source control, issue trackers and browser configuration.

| Variable | Purpose | State |
|---|---|---|
| `NODE_ENV=production` | Production security behavior | Required |
| `DB_PATH=/data/store.sqlite` | SQLite on persistent volume | Required |
| `ADMIN_PASSWORD` | Initial super admin password seed | Required; generate privately |
| `SESSION_SECRET` | HMAC for session tokens | Required; generate separately |
| `FRONTEND_ORIGIN=https://jitendersainik2006-ops.github.io` | Exact CORS and mutation origin | Required; validate cookies in browsers |
| `COOKIE_SAME_SITE` | Optional `Strict`, `Lax`, or `None` | Cross-site Pages requires browser testing; `None` also requires Secure |
| `YAMRAJ_SHIPPING_FLAT_RUPEES` | Unverified configurable shipping estimate | Optional; do not advertise as carrier rate |
| `YAMRAJ_TAX_BPS` | Configurable tax basis points | Optional; confirm applicable tax treatment with owner/accountant |
| `TRUST_PROXY=true` | Trust first `X-Forwarded-For` address | Only after confirming host proxy topology |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Potential Razorpay test/live server credentials | Not consumed by the application; integration pending |
| `SHIPROCKET_EMAIL`, `SHIPROCKET_PASSWORD`, `SHIPROCKET_WEBHOOK_TOKEN` | Potential Shiprocket API/webhook credentials | Not consumed by the application; integration pending |
| `RESEND_API_KEY`, `EMAIL_FROM` | Potential Resend transactional email credentials/from address | Not consumed by the application; integration pending |

Do not set the provider variables until the corresponding integration has been implemented and audited. No example secrets are provided.

## Hosting model and rollout

Railway is a candidate because it can run the existing Node process with a persistent volume. Current Railway documentation lists a $0 Free plan with $5 monthly usage credits, up to 0.5 GB volume, and idle sleep. Credits and resource usage do not guarantee a continuously available production service. Confirm [current pricing](https://railway.com/pricing), [volume limits](https://docs.railway.com/volumes/reference), and [backup behavior](https://docs.railway.com/volumes/backups) in the account before provisioning. No service was created, and no billing was enabled.

Before a later deployment:

1. Owner creates/authorizes a hosting project and approves its plan/billing boundary.
2. Create one Node service and one persistent volume. Mount to `/data`; set `DB_PATH=/data/store.sqlite` and configure a persistent private upload directory on that volume. The current application default private-upload path follows the database directory; explicitly verify permissions and persistence on the host.
3. Configure the production variables above through provider secrets; use unique values and do not send them in chat.
4. Deploy a staging copy against a new empty database, run migrations and isolated tests, verify health, login cookies, file storage and backups.
5. Set a stable HTTPS API origin and later set GitHub repository variable `YAMRAJ_API_BASE`. Confirm browser cookie behavior: Pages and an unrelated API hostname are cross-site and browser third-party-cookie blocking can break cookie sessions even when CORS is correct.
6. Keep one backend replica. Establish log redaction, uptime/latency/error alerts, disk alerts, upload retention, restore drills, incident ownership and rollback procedure.
7. Only after explicit release approval, deploy and verify the public site and backend together.

`railway.json` only contains a start command and health-check path. It does not provision a volume, secrets, domain, backup schedule or account.

## SQLite backup and restore

The commands below are local scripts. Stop the server before restoring. Store backups encrypted with restricted access off the host; backups contain customer and order data. The utility creates a consistent serialized SQLite snapshot, checks `PRAGMA integrity_check`, writes owner-only permissions where supported, and prints a SHA-256 checksum. Restore writes only to a new target and refuses both an existing path and the current `DB_PATH`.

```powershell
$env:DB_PATH = 'C:\secure-data\store.sqlite'
node scripts/backup-database.mjs 'D:\restricted-backups\yamraj-2026-12-21.sqlite'
node scripts/restore-database.mjs 'D:\restricted-backups\yamraj-2026-12-21.sqlite' 'C:\secure-data\restore-check.sqlite'
```

For a restore drill: stop the application, restore to a new path, inspect record counts and `integrity_check`, verify the expected customer/order records, then have the owner/operator choose the cutover. Do not use this script to overwrite or replace a production DB. Back up private uploads alongside SQLite using a protected, consistent storage snapshot; the SQLite backup does not include files.

## Payment provider readiness (Razorpay)

No Razorpay SDK/client or transaction lifecycle is wired to checkout. Do not set Razorpay credentials and do not label any current order “paid”. The official standard flow requires server-side order creation, passing the provider order ID to Checkout, server verification of the returned HMAC signature against the stored server-created order ID, and payment-status confirmation. Webhooks use the raw body for signature checking, need event-ID deduplication, and must tolerate retry and event-order variance. See [Razorpay standard integration](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps) and [webhook guidance](https://razorpay.com/docs/webhooks).

Required implementation before enabling payment:

- Add a separate persisted payment-intent/transaction model with unique provider IDs and idempotency; keep order/inventory reservation separate from fulfillment.
- Server-side create/fetch/refund calls; amount/currency must be derived from the database order, never trusted from the browser.
- Verify Checkout HMAC with timing-safe comparison using the stored provider order ID. Verify webhook signatures using the exact raw request bytes and a separate webhook secret.
- Deduplicate webhook event IDs and payment IDs, handle out-of-order/retry events, reconcile captured/failed/refunded amounts, and restore inventory only through a validated cancellation/release path.
- Add provider sandbox credentials, configured webhook URL/events, approved return URL, test/live mode separation, and owner permission to create/charge a merchant account.
- Test successful, failed, cancelled, duplicate and malformed signatures against official sandbox/test mode before production. No sandbox account is configured in this worktree.

## Shipping provider readiness (Shiprocket)

No carrier API calls or shipping labels exist. Shiprocket’s official docs say its JWT is generated through its authentication endpoint and valid API credentials can affect real-time account data. Serviceability responses require real pickup/delivery postcodes and parcel/payment parameters; webhook delivery needs a configured callback and security token. See [Shiprocket API documentation](https://apidocs.shiprocket.in/).

Required before enabling shipping:

- Owner confirms origin warehouse pickup postcode/address, package weight/dimensions, COD policy, return address, packaging process and account terms.
- Use server-only credentials and encrypted/rotated provider tokens; never expose provider token in the frontend.
- Call serviceability/rates for the real parcel and destination, store provider result and expiry, and show only genuine values.
- Create shipments only for eligible unpaid/COD or verified-captured orders, persist provider order/shipment/AWB identity idempotently, and implement cancellation/return pickup and status reconciliation.
- Validate webhook authenticity with the configured token, bind each event to a known shipment, make updates idempotent, and retain an audit trail.
- Test using the owner’s approved test account; API docs warn valid credentials may modify real-time account data. Credentials and account are absent; no rate or tracking claim is made.

## Email, recovery, and notifications

Password recovery creates a hashed short-lived single-use token but does not reveal or send it. Registration, order, supplier, refund and shipping emails are not sent. Resend is one potential HTTPS API provider; its docs describe server Bearer credentials, idempotency keys and delivery webhooks. See [Resend email API](https://resend.com/features/email-api) and [idempotency behavior](https://resend.com/changelog/idempotency-keys).

Before sending: owner supplies/configures a verified sending domain, `RESEND_API_KEY`, permitted `EMAIL_FROM`, SPF/DKIM/DMARC, privacy/retention decision and production webhook secret/endpoint. Implement a persistent outbox, retry limits/backoff, per-event idempotency, delivery/bounce logs and secret redaction. Do not display “email sent” until an actual accepted provider response is saved; do not disclose whether a recovery address is registered.

## Security and pre-launch audit

Locally verified: server-side admin role checks, session revocation on deactivation/supplier suspension, hashed session token storage, scrypt passwords, secure production cookie flags, exact-origin mutation protection, upload MIME+magic/size validation, private files outside public static paths, successful admin audit logs without request bodies, order ownership checks, SQLite write transactions for stock/order creation, rate-limit tests, and forward-only order/return/supplier fulfilment transitions.

Still requires deployment/owner validation: HTTPS and domain/cookie behavior; secret generation/rotation; backup and upload restore; host storage permissions; server log and crash monitoring; rate limiting behind the actual trusted proxy; privacy retention/deletion rules for identity documents; incident response; real product provenance/rights; tax/legal settings; supplier KYB/KYC and manual evidence process; penetration test; dependency scanning against current advisories; payment/shipping/email sandbox integration; and an operational reconciliation owner.
