// Checks a card maker unlock code with Lemon Squeezy and links it to one wedding.
// Called by src/worker.js for POST /api/unlock.
//
// Settings (Cloudflare > Workers & Pages > pocket-coordinator > Settings > Variables and Secrets):
//   LEMONSQUEEZY_API_KEY   (secret)  API key from Lemon Squeezy > Settings > API
//   LEMONSQUEEZY_STORE_ID  (text)    your store's number, so only your own codes work
//   TEST_CODE              (secret, optional) a made-up code you can use for testing
//
// How the link works: the first time a code is used, Lemon Squeezy records an
// "activation" named after the couple's names + wedding date. After that the code
// only unlocks cards with those same names and date (on any device).

const LS = "https://api.lemonsqueezy.com/v1";

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const norm = (s) =>
  String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "");

async function lsForm(path, fields) {
  const r = await fetch(LS + path, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields).toString(),
  });
  return r.json().catch(() => ({}));
}

export async function handleUnlock(request, env) {
  let body;
  try { body = await request.json(); } catch { return json(400, { ok: false, message: "Something went wrong. Please try again." }); }

  const key = String(body.key || "").trim();
  const names = norm(body.names);
  const date = String(body.date || "").slice(0, 10);
  if (!key || key.length > 100) return json(400, { ok: false, message: "Type or paste your unlock code." });
  if (!names || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return json(400, { ok: false, message: "Add your names and wedding date on the Couple & Venue tab, copy the Export again, then unlock." });

  const sig = (names.slice(0, 80) + "|" + date);

  if (env.TEST_CODE && key === env.TEST_CODE) return json(200, { ok: true, test: true });
  if (!env.LEMONSQUEEZY_API_KEY)
    return json(503, { ok: false, message: "Unlocking isn't switched on yet. Please email us and we'll sort it out." });

  const v = await lsForm("/licenses/validate", { license_key: key });
  const lk = v && v.license_key;
  if (!lk) return json(200, { ok: false, message: "That code wasn't found. Check it against your order email." });
  if (env.LEMONSQUEEZY_STORE_ID && String(v.meta && v.meta.store_id) !== String(env.LEMONSQUEEZY_STORE_ID))
    return json(200, { ok: false, message: "That code wasn't found. Check it against your order email." });
  if (lk.status === "disabled" || lk.status === "expired")
    return json(200, { ok: false, message: "That code is no longer active. Please email us." });

  // Which wedding is this code already linked to?
  const r = await fetch(`${LS}/license-key-instances?filter[license_key_id]=${encodeURIComponent(lk.id)}`, {
    headers: { Accept: "application/vnd.api+json", Authorization: `Bearer ${env.LEMONSQUEEZY_API_KEY}` },
  });
  const list = await r.json().catch(() => ({}));
  const linked = (list.data || []).map((d) => d.attributes && d.attributes.name);

  if (linked.includes(sig)) return json(200, { ok: true });
  if (linked.length > 0)
    return json(200, {
      ok: false,
      message: "This code is already linked to a wedding with different names or a different date. Fixed a typo or changed the date? Email us and we'll reset it.",
    });

  const a = await lsForm("/licenses/activate", { license_key: key, instance_name: sig });
  if (a && a.activated) return json(200, { ok: true });
  return json(200, { ok: false, message: "We couldn't link that code. Please email us and we'll help." });
}

export const notAllowed = () => json(405, { ok: false });
