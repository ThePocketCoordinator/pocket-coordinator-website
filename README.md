# The Pocket Coordinator website

Static site for thepocketcoordinator.com.au, hosted on Cloudflare Pages (no build step, output directory is the repository root).

- **Change prices, checkout links, email, social links or ABN:** edit `assets/config.js` only.
- **Unlock codes:** `functions/api/unlock.js` checks Lemon Squeezy licence keys. Needs Cloudflare variables `LEMONSQUEEZY_API_KEY`, `LEMONSQUEEZY_STORE_ID` and optionally `TEST_CODE`.
- `_redirects` holds short links, `_headers` security headers, `_routes.json` keeps Functions on `/api/*` only.
