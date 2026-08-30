# Cursor Prompt — Raast Payment Request

Use in workspace `raast-payment-request`. Separate from portfolio/career repos.

---

## Prompt

```
Build a standalone client-side web app called "Raast Pay Request" for Pakistan.

## Context
- pakpay-qr generates Raast P2P QR codes from Pakistani IBANs locally (MIT).
- P2P only — funds go to an IBAN. No merchant settlement or payment verification.
- Not affiliated with SBP or Raast.

## Goal
Shop owner, freelancer, or support agent enters IBAN + amount (+ optional note), gets a
scannable Raast QR, downloads PNG/SVG or copies a WhatsApp message.

## Stack
- Vite + vanilla JavaScript
- npm package: pakpay-qr (local file:../pakpay-qr)
- No backend, no database — IBAN never leaves the browser

## Features (MVP)
1. Form: IBAN, amount PKR, optional note, optional expiry
2. Live QR via createRaastQrDataUrl — debounced validation errors
3. Download PNG / SVG
4. Copy for WhatsApp message template
5. Privacy line in UI

## Do NOT
- Add payment verification or webhooks
- Mix with portfolio repo
- Claim SBP/Raast endorsement
```
