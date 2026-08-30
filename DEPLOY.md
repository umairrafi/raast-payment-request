# Deploy — Cloudflare Pages

**Repo:** https://github.com/umairrafi/raast-payment-request

## One-time: add GitHub secrets

Use the **same values** as your portfolio repo (`muhammad-umair-portfolio`):

https://github.com/umairrafi/raast-payment-request/settings/secrets/actions

| Secret | Source |
|--------|--------|
| `CLOUDFLARE_API_TOKEN` | [Cloudflare API tokens](https://dash.cloudflare.com/profile/api-tokens) — Pages Edit |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → Workers & Pages → right panel |

## Deploy

Push to `main` or run **Actions → Deploy to Cloudflare Pages → Run workflow**.

## Live URL (after deploy)

https://raast-payment-request.pages.dev

(Custom domain optional in Cloudflare Pages settings.)
