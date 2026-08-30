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

Copy the `database_id` from the output.

### GitHub secret

Add to https://github.com/umairrafi/raast-payment-request/settings/secrets/actions

| Secret | Value |
|--------|--------|
| `CLOUDFLARE_API_TOKEN` | (same as portfolio) |
| `CLOUDFLARE_ACCOUNT_ID` | (same as portfolio) |
| `D1_DATABASE_ID` | from `wrangler d1 create` |

### Apply migrations locally (optional)

```bash
# Paste database_id into wrangler.toml first
npx wrangler d1 migrations apply raast-merchants --remote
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
