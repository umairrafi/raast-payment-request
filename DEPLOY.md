# Deploy — PakPay (Raast merchant pages)

**Live:** https://raast-payment-request.pages.dev  
**Repo:** https://github.com/umairrafi/raast-payment-request

## What’s new

- **Merchant registration** — IBAN stored server-side (Cloudflare D1)
- **Public pay page** `/pay/your-shop` — shows shop name + account title only, **no IBAN**
- **Server-side QR** — amount → QR via API (IBAN never sent to customer browser)

---

## One-time: D1 database

```bash
cd raast-payment-request
npx wrangler login
npx wrangler d1 create raast-merchants
```

Copy the `database_id` from the output, then add GitHub secret **`D1_DATABASE_ID`**. Re-run deploy (push to `main` or Actions → Run workflow).

### API token permissions

Your **`CLOUDFLARE_API_TOKEN`** must include (same Cloudflare account as Pages):

| Permission | Access |
|------------|--------|
| **Account → D1** | Edit |
| **Account → Cloudflare Pages** | Edit |

Create or edit at [Cloudflare API tokens](https://dash.cloudflare.com/profile/api-tokens). A **Pages-only** token will deploy the site but fail D1 migrations with error `7403`.

### Apply migrations locally (if CI migration fails)

```bash
# Add database_id to wrangler.toml under [[d1_databases]], then:
npx wrangler login
npm run db:migrate
```

---

## Deploy

Push to `main` or **Actions → Deploy to Cloudflare Pages → Run workflow**.

---

## Routes

| URL | Who |
|-----|-----|
| `/#/` | Landing |
| `/#/register` | Merchant signup (IBAN entered once) |
| `/#/pay/ali-grocery` | **Customer** — amount + QR, no IBAN shown |
| `/#/merchant/ali-grocery` | **Merchant** dashboard — copy share link |

---

## Local dev

```bash
npm install
npm run build
npx wrangler pages dev dist --compatibility-flags=nodejs_compat
```

Requires `database_id` in `wrangler.toml` and local D1:

```bash
npx wrangler d1 migrations apply raast-merchants --local
```
