# PakPay — Raast QR for shops

Merchant registration + **public pay pages** where customers never see your IBAN.

**Live:** https://raast-payment-request.pages.dev

## For merchants

1. **[Register your shop](https://raast-payment-request.pages.dev/#/register)** — name, account title, IBAN (stored once, server-side)
2. Share your link: `https://raast-payment-request.pages.dev/#/pay/your-shop`
3. Customers enter amount → scan QR → pay via Raast

## For customers

Open the shop link. You see **shop name** and **account title** only — not the IBAN. Scan the QR in your banking app and verify the account title before paying.

## Stack

- **Frontend:** Vite
- **QR library:** [pakpay-qr](https://github.com/umairrafi/pakpay-qr)
- **Backend:** Cloudflare Pages Functions + D1

See [DEPLOY.md](./DEPLOY.md) for D1 setup.

## License

MIT
