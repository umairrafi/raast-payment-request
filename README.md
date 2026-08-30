# Raast Payment Request

Client-side web app: generate a Raast P2P QR from a Pakistani IBAN + amount, download PNG/SVG, or copy a WhatsApp-ready message.

Built with [`pakpay-qr`](https://github.com/umairrafi/pakpay-qr). Separate from career/portfolio work.

**Live app (after Cloudflare secrets):** https://raast-payment-request.pages.dev — see [DEPLOY.md](./DEPLOY.md)

## Disclaimer

Independent tool — not affiliated with State Bank of Pakistan or Raast Payments Pakistan. P2P QR only; no payment processing.

## Run locally

```bash
cd raast-payment-request
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Features

- Live Raast QR preview (IBAN + amount + optional expiry)
- Download PNG / SVG
- Copy WhatsApp payment message
- All processing in the browser — IBAN never sent to a server

## Cursor prompt

See `PROMPT.md` for the scaffold prompt used to create this app.
