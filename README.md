# ParnieStore

ParnieStore is a Next.js 15 / React 19 / TypeScript storefront starter with a protected administrator area, Supabase-backed authentication and first-party visitor analytics.

## 1. Requirements

- Node.js 20.9 or newer (LTS recommended)
- npm
- A Supabase project

## 2. Install and run on Windows

Open this folder in VS Code, then Terminal → New Terminal:

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run dev
```

Open `http://localhost:3000`.

If PowerShell blocks `npm.ps1`, use `npm.cmd` as above; there is no need to change the Windows execution policy.

## 3. Connect Supabase (required for real admin access and analytics)

1. Create a project at https://supabase.com.
2. Open **Project Settings → API Keys** and copy the Project URL, publishable key, and secret key. Use the new `sb_publishable_...` and `sb_secret_...` keys.
3. Put them in `.env.local`:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
```

4. In Supabase, open **SQL Editor**, paste and run `supabase/migrations/0001_parniestore_core.sql`.
5. Restart the Next.js server after changing `.env.local`.

**Never** put the secret key in a `NEXT_PUBLIC_` variable, commit `.env.local`, or send the key to a browser.

## 4. Administrator login (username + password; no email)

The public sign-in form is `/admin/login`; the dashboard is `/admin` and is protected on the server. Admins sign in using a username and password. Supabase Auth internally needs an email/phone identifier, so the server maps usernames to a private `.invalid` alias. No email address is requested, displayed, or sent.

Use the **Root administrator login** instructions below to bootstrap the first owner account. Do not create admin users manually in the Supabase dashboard unless you also set the trusted app metadata and matching profile.

## 5. Real statistics and what they mean

After the migration and environment setup, the admin Overview reads live counts from Supabase and refreshes every 30 seconds:

- **Active visitors:** distinct random in-memory browser-session IDs with a heartbeat in the last five minutes.
- **Page views today:** recorded storefront page views since 00:00 UTC.
- **Registered users:** rows in `profiles`.
- **Pending approvals:** profiles whose approval status is `pending`.
- **Published products / games:** published catalogue records (products must also be `active`).
- **Visitor activity:** actual recorded storefront page views over the last seven days.

Analytics starts at zero and builds as visitors use the storefront; there are no seeded or invented counts. It is first-party, keeps the random visitor ID in memory only (not cookies or local/session storage), and does not store IP addresses, email addresses, or browser fingerprints. Active visitors are an approximate session metric, not a guaranteed count of unique people. As with any public analytics endpoint, production deployment should add edge/server rate limiting, a retention policy for old events, and a privacy notice appropriate to your market.

The stats API checks the authenticated user's trusted admin role before using the server-only service key. If the database migration or service key is missing, the dashboard displays an error instead of presenting sample data.


## Root administrator login (username + password, no email)

The admin sign-in screen accepts a username and password. Supabase Auth internally requires an email/phone identifier, so ParnieStore creates a private, server-only alias such as `parnie_root@accounts.parniestore.invalid`; this is never shown to the user and no email is collected or sent.

1. Create a Supabase project and apply migrations `0001`, `0002`, `0003`, and `0004` in order.
2. Copy `.env.example` to `.env.local` and fill in `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY`. The secret key must remain server-side and must never use a `NEXT_PUBLIC_` prefix. The publishable key is designed for public/client use; database access still depends on grants and RLS policies.
3. Set `ROOT_ADMIN_USERNAME=parnie_root` and set `ROOT_ADMIN_PASSWORD` to the one-time root password supplied to you separately (at least 14 characters).
4. Run `npm.cmd install`, then `npm.cmd run admin:bootstrap`. This creates or updates the root auth user, sets its trusted `app_metadata.role=admin` and `app_metadata.admin_level=owner`, and upserts its approved admin profile.
5. Remove `ROOT_ADMIN_PASSWORD` from `.env.local` after bootstrap; keep the credential in a password manager. Then run `npm.cmd run dev` and sign in at `/admin/login`.

The owner can open **Settings → Manage administrators** to create additional administrator usernames and passwords. Those accounts do not need an email address. Only the owner-level root account can create or remove other administrators. Never share the Supabase secret key. If Supabase is not configured, the admin login cannot authenticate yet; the bootstrap script intentionally refuses to create a fake local-only account.

## 6. Current implementation boundaries

Implemented in this package:

- Public `/admin/login` screen using username/password only (server-side internal alias).
- Server-side admin role gate on `/admin`, admin statistics and administrator-management APIs.
- One-time root-owner bootstrap script and owner-only create/remove administrator page at `/admin/administrators`.
- Sign-out action.
- Supabase analytics event storage and real visitor/page-view counts.
- Initial schema and row-level security policies for profiles, games, products, pages, reviews, sessions, status and analytics.

Implemented in the latest catalogue update:

- Customer registrations are listed from Supabase and can be approved, rejected, suspended or restored from the admin panel.
- Games and products have persistent Supabase create, edit and delete operations. Refreshing the dashboard reloads saved records rather than local mock data.
- Product editor supports descriptions, images, gallery URLs, base pricing, purchasable duration/options, grouped feature lists, system requirements and a private digital download upload.
- Store flow is `/cheats` → game page → product detail page → cart → approved-customer checkout. Cart prices and selected options are checked again on the server before invoice creation.

Still needs completion and production testing: custom page/review/status editing, refunds and support workflows, anti-abuse/rate limiting, analytics retention, backups, deployment hardening, and end-to-end payment tests. The wallet is intentionally not configured in this package until the store owner supplies and tests a receiving address. Do not accept real payments until all checkout, cron verification and delivery steps have been tested.

## 7. Customer account panel and digital orders

Customer account routes:

- `/account/login` — username/password sign-in and registration (no email field).
- `/account` — approved customer's account, order history and download links.
- `/admin/login` and `/admin` remain separate administrator-only routes.

New customers are created with `approval_status = 'pending'`. An administrator must approve the profile before the customer can sign in. The registration API uses Supabase's server-side Admin Auth API and a deterministic internal alias (`username@accounts.parniestore.invalid`) because Supabase password auth requires an email/phone identifier. The alias is generated only on the server and is never shown to the customer. Keep the secret key private. Configure Supabase Auth password policy and rate limiting before public launch.

Run the SQL migrations, in order:

1. `supabase/migrations/0001_parniestore_core.sql`
2. `supabase/migrations/0002_customer_commerce.sql`
3. `supabase/migrations/0003_crypto_direct_wallets.sql`
4. `supabase/migrations/0004_catalog_product_details.sql`

Create a **private** Supabase Storage bucket named `digital-products` (migration 0002 creates it). Upload each downloadable file there and save its object path in `products.download_file_path` / the corresponding `order_items.download_path`. Customers receive a short-lived signed download only if the order is marked `paid` and belongs to their account.

**Important payment boundary:** the project includes direct BSC USDT invoice creation and on-chain verification, but the receiving wallet, RPC reliability, cron monitoring and end-to-end delivery must be configured and tested by the store owner before accepting real payments. Do not manually mark orders paid based on a browser redirect or customer-submitted screenshot. The homepage's sample product cards may still need replacement with your final catalogue content.

## 8. Direct crypto wallet checkout (USDT on BNB Smart Chain)

The direct-wallet implementation intentionally starts with **one supported asset/network only: USDT (BEP20) on BNB Smart Chain, chain ID 56**. It does not accept BTC, ETH, TRC20 USDT, BEP2, BNB, or tokens on another chain. Do not tell customers to send a different asset/network.

### Configure the receiving wallet

1. Use a BNB Smart Chain-compatible wallet that you control. Copy its public `0x...` receiving address. The application does not need your wallet seed phrase or private key and must never be given either.
2. Set the following in `.env.local` (the address is public; the RPC URL and cron secret should be kept server-side):

```env
BSC_RPC_URL=https://your-trusted-bsc-rpc.example
BSC_USDT_RECEIVING_ADDRESS=0xYOUR_BSC_WALLET_ADDRESS
BSC_USDT_CONTRACT=0x55d398326f99059fF775485246999027B3197955
BSC_REQUIRED_CONFIRMATIONS=15
CRON_SECRET=use-a-long-random-secret
COINGECKO_DEMO_API_KEY=
```

`BSC_RPC_URL` should be a reliable BNB Smart Chain mainnet RPC endpoint from a provider you trust. The example public RPC in `.env.example` is only a starter value and has no uptime guarantee. The USDT contract is configured to the BSC USDT contract; do not replace it with a token contract from another chain. The USDT/EUR quote is fetched server-side from CoinGecko when an invoice is created. A random 8-decimal tail distinguishes simultaneous invoices sent to the same wallet; customers must send the exact quoted amount.

3. Apply `supabase/migrations/0003_crypto_direct_wallets.sql` after migrations 0001 and 0002.
4. Restart Next.js after editing `.env.local`.
5. Configure a scheduled request to `GET /api/crypto/verify` once per minute with header `Authorization: Bearer <CRON_SECRET>`. `vercel.json` includes a one-minute Vercel Cron schedule. On another host, configure its scheduler to make the same authenticated request. The verifier is not triggered by a customer redirect and never trusts a submitted transaction hash.
6. Deploy over HTTPS. Test first with a low-value transaction on BSC mainnet and confirm the invoice/order transition before selling valuable products.

### Customer checkout and delivery

- `/cheats` lists published, active products from Supabase.
- `/cart` stores the selected product and duration options; `/checkout` requires a signed-in, approved customer and creates one invoice for the cart.
- The server reads products, selected options and quantities from Supabase, validates the current prices, creates a pending order with line items and invoice, and displays the exact USDT amount and store address.
- The verifier scans BSC USDT `Transfer` logs for the exact receiving address and exact raw token amount, checks the successful transaction receipt and token contract, checks the quote time window, and waits for the configured block confirmations.
- Only then does the server set the order to `paid`. The existing customer account download endpoint checks that paid order and issues a short-lived signed URL from the private `digital-products` bucket.
- Customers can see the order and download in `/account`; administrators can inspect orders and transaction links at `/admin/orders`.

### Important operational and security limits

- This first version supports BSC USDT only. BTC, ETH, TRC20, other EVM chains, refunds, and automatic sweeping/consolidation are not implemented.
- Funds are sent directly to the receiving address you configure. The application never stores a private key and cannot move funds from your wallet.
- The receiving address is a shared wallet address. Exact invoice amounts plus on-chain log verification are used to associate payments. Do not manually mark orders paid based on screenshots, messages, or unverified hashes.
- The verifier handles exact-amount payments only. Wrong-amount, late, or otherwise ambiguous transfers are not automatically fulfilled and need administrator support review.
- The current checkout has a 30-minute quote window. A transfer confirmed on-chain after the quote window is marked for review, not auto-delivered.
- Configure RPC reliability, cron monitoring, rate limiting, database backups, privacy/consumer disclosures, and a documented refund/support process before production. Monitor the cron endpoint and RPC provider; if the verifier stops running, payments remain pending and downloads stay locked.
- Do not use this flow for products or services that are unlawful or violate applicable platform, payment, or local rules. Obtain legal/accounting advice for crypto acceptance, consumer refunds, tax and AML obligations in your jurisdiction.

## 9. Storefront page templates added

The storefront now includes reusable database-driven public routes:

- `/cheats` — published game collections and products from Supabase.
- `/cheats/[gameSlug]` — reusable game landing page. Create and publish a game in the `games` table; no game-specific page code is needed.
- `/cheats/[productSlug]` — short product URL, with product gallery, full description, grouped feature lists, system requirements, purchase options and Add to cart.
- `/cheats/[gameSlug]/[productSlug]` — backwards-compatible nested product URL.
- `/reviews` — shows approved customer reviews and calculates the average rating from published reviews.
- `/status` — reads service states from `site_status` and clearly reports when live status data is not configured.

The homepage no longer displays invented game/product listings. It links visitors to the live catalogue. The catalogue is empty until you add and publish real games and products.

## 10. Work remaining before production launch

This archive is a development milestone, not a production-ready launch. Remaining work includes:

1. Connect the remaining custom page, review moderation and service-status editing workflows to Supabase.
2. Complete legal/support content with the actual business details and contact channels supplied by the store owner.
3. Configure the receiving wallet and RPC/cron environment only after storefront, account approvals, cart and admin workflows have been tested. Until then, do not accept customer funds.
4. Install dependencies and run lint, type-check, production build, database migration tests, authentication tests and end-to-end payment-verification tests before launch.

No wallet address is required to continue building the storefront. Leave the BSC receiving address unset until you are ready to configure payments; checkout must remain unavailable until the payment configuration is complete.


**Key safety:** Never put `SUPABASE_SECRET_KEY` in a `NEXT_PUBLIC_` variable, commit `.env.local`, or send it to a browser. Rotate any secret key that has been pasted into chat, email, screenshots, or a public repository.


## Product detail and pricing update

- Product pages now use a structured `Cheat details`, `Product information`, and numbered `Cheat features` layout.
- The product editor includes five optional access-duration price fields: 1 Day, 3 Days, 1 Week, 1 Month, and Unlimited. Leave a price blank to omit that duration from the customer-facing purchase selector.
- Prices are stored in the existing `purchase_options` JSON field. No additional Supabase migration is required.

## Passolig-inspired storefront refresh

This version refreshes the public storefront with a premium software landing-page structure inspired by the PassoligBot reference, while using a dark charcoal and violet accent palette inspired by Surch Cheats. The ParnieStore brand, Supabase catalogue, admin management, customer accounts, cart, checkout, product pages, purchase durations and existing migrations are retained. No new Supabase migration is required for this visual update.

To install over an existing project, stop the dev server, extract this archive over the project folder, keep the existing `.env.local`, then run `npm.cmd run dev` in PowerShell.
