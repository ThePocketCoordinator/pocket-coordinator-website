// The Pocket Coordinator website (Cloudflare Worker with static assets).
// Pages and files in /public are served directly by Cloudflare.
// Only /api/* reaches this code (see run_worker_first in wrangler.jsonc).
import { handleUnlock, handleReset, notAllowed } from "./unlock.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/unlock") {
      return request.method === "POST" ? handleUnlock(request, env) : notAllowed();
    }
    if (url.pathname === "/api/reset") {
      return request.method === "POST" ? handleReset(request, env) : notAllowed();
    }
    return env.ASSETS.fetch(request);
  },
};
