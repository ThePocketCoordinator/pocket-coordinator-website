/* ============================================================
   THE ONE FILE TO EDIT
   Prices, checkout links, email and social links for the whole site.
   Change the text between the quote marks, then save (commit).
   ============================================================ */
window.POCKET = {
  // Prices shown on the site (Australian dollars). Change them here only.
  digitalPrice: "29",          // what people pay now (founding price)
  digitalFullPrice: "39",      // the normal price after the founding offer
  printedPrice: "99",
  printedFullPrice: "119",
  foundingNote: "Founding price for our first 100 couples",
  // Set to false when the founding offer ends (hides the "then A$39" lines).
  foundingOn: true,

  // Checkout links. Paste the "Share" link for each product from Lemon Squeezy.
  // Until these are filled in, the Buy buttons show a "Coming soon" note.
  digitalCheckout: "",         // e.g. "https://thepocketcoordinator.lemonsqueezy.com/buy/xxxx"
  printedCheckout: "",         // Lemon Squeezy or Stripe payment link for the printed set

  // Contact and social
  email: "hello@thepocketcoordinator.com.au",
  instagram: "",               // e.g. "https://www.instagram.com/thepocketcoordinator"
  tiktok: "",                  // e.g. "https://www.tiktok.com/@thepocketcoordinator"

  // Business details for the Terms page
  abn: "",                     // e.g. "12 345 678 901"
  state: "New South Wales",

  // Printed sets: how many days to allow before the wedding
  printedLeadTime: "3 weeks"
};

/* Below here fills the values into the pages. No need to edit. */
(function () {
  var C = window.POCKET;
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function run() {
    each("[data-cfg]", function (el) { var v = C[el.getAttribute("data-cfg")]; if (v !== undefined && v !== "") el.textContent = v; });
    each("[data-founding]", function (el) { el.hidden = !C.foundingOn; });
    each("[data-checkout]", function (el) {
      var url = C[el.getAttribute("data-checkout")];
      if (url) { el.href = url; el.removeAttribute("aria-disabled"); }
      else {
        el.href = "#";
        el.setAttribute("aria-disabled", "true");
        el.addEventListener("click", function (e) {
          e.preventDefault();
          var note = el.parentNode.querySelector(".soon");
          if (!note) { note = document.createElement("p"); note.className = "fine soon"; note.setAttribute("role", "status"); el.parentNode.appendChild(note); }
          note.textContent = "Opening very soon. Email " + C.email + " and we'll let you know the moment it's ready.";
        });
      }
    });
    each("[data-email]", function (el) { el.href = "mailto:" + C.email; if (!el.children.length) el.textContent = C.email; });
    each("[data-social]", function (el) {
      var url = C[el.getAttribute("data-social")];
      if (url) el.href = url; else (el.closest("li") || el).hidden = true;
    });
    each("[data-abn]", function (el) { if (C.abn) el.textContent = "ABN " + C.abn; else el.hidden = true; });
    if (!C.foundingOn) {
      each("[data-cfg='digitalPrice']", function (el) { el.textContent = C.digitalFullPrice; });
      each("[data-cfg='printedPrice']", function (el) { el.textContent = C.printedFullPrice; });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
