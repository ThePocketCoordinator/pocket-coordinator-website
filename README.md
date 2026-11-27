# The Pocket Coordinator website

Site for thepocketcoordinator.com.au, deployed as a Cloudflare Worker with static assets (Cloudflare builds it with `npx wrangler deploy` on every push to `main`).

- **Change prices, checkout links, email, social links or ABN:** edit `public/assets/config.js` only.
- **Pages and images:** everything in `public/` is the website as visitors see it.
- **Unlock codes:** `src/unlock.js` checks Lemon Squeezy licence keys at `/api/unlock`. Set these in Cloudflare (Settings, Variables and Secrets): `LEMONSQUEEZY_API_KEY` (secret), `LEMONSQUEEZY_STORE_ID`, and optionally `TEST_CODE` (secret), and `RESET_PASSWORD` (secret) for the code reset page at /admin/reset/.
- `public/_redirects` holds short links and `public/_headers` security headers.
