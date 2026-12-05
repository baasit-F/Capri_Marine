/* Capri Marine — HubSpot integration
   Sends the site's own forms straight into HubSpot through the public Forms API
   (no API key needed; the endpoint allows browser CORS requests), and loads the
   HubSpot tracking code so each contact shows which pages they viewed.

   SETUP: fill in each formGuid below. See HUBSPOT-SETUP.md.
   A form without a formGuid keeps working through Netlify Forms only. */
(function () {
  const CONFIG = {
    portalId: "248183835",   // Hub ID of the "capri marine" HubSpot account
    trackingHost: "js-na2.hs-scripts.com", // this account lives in HubSpot's na2 data center
    loadTrackingCode: true,  // page-view tracking + attributes submissions to the visitor

    // The contact properties boat_of_interest, trade_in and financing_interest exist in
    // HubSpot and must be on the Sales Inquiry form. Set false to fall back to writing
    // those answers into the contact's Message field instead.
    useCustomProperties: true,

    forms: {
      // key = the <form name="…"> on the site
      quote:   { formGuid: "d93bab75-b6d4-4e19-9296-af0fc1ac5af2" },   // HubSpot form: "Website – Sales Inquiry"
      general: { formGuid: "3742b073-8dd8-4eab-8c37-c5b32a1325ba" }    // HubSpot form: "Website – General Question"
    }
  };

  // Site field → HubSpot contact property. "name" is split into firstname/lastname.
  const CUSTOM = {
    boat:      { prop: "boat_of_interest",   label: "Boat of interest" },
    trade:     { prop: "trade_in",           label: "Trade-in" },
    financing: { prop: "financing_interest", label: "Financing" }
  };
  // inquiry_type is a hidden input on each form (Sales Inquiry / General Question).
  const STANDARD = { email: "email", phone: "phone", message: "message", inquiry_type: "inquiry_type" };

  const enabled = /^\d+$/.test(CONFIG.portalId);
  const guidFor = (form) => (CONFIG.forms[form.getAttribute("name")] || {}).formGuid;
  window.CAPRI_HUBSPOT = { enabled, config: CONFIG };

  /* ---------- Tracking code ---------- */
  if (enabled && CONFIG.loadTrackingCode && !document.getElementById("hs-script-loader")) {
    const s = document.createElement("script");
    s.id = "hs-script-loader";
    s.async = true;
    s.defer = true;
    s.src = "https://" + CONFIG.trackingHost + "/" + CONFIG.portalId + ".js";
    document.head.appendChild(s);
  }

  const cookie = (name) => {
    const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : undefined;
  };

  /* ---------- Build the HubSpot payload from a site form ---------- */
  function toHubSpotFields(form, fd) {
    const fields = [];
    const add = (name, value) => {
      value = (value || "").toString().trim();
      if (value) fields.push({ objectTypeId: "0-1", name, value });
    };

    const full = (fd.get("name") || "").toString().trim().replace(/\s+/g, " ");
    if (full) {
      const i = full.indexOf(" ");
      add("firstname", i === -1 ? full : full.slice(0, i));
      add("lastname", i === -1 ? "" : full.slice(i + 1));
    }

    let message = (fd.get("message") || "").toString().trim();
    const extras = [];
    Object.keys(CUSTOM).forEach((key) => {
      const v = (fd.get(key) || "").toString().trim();
      if (!v) return;
      if (CONFIG.useCustomProperties) return add(CUSTOM[key].prop, v);
      const el = form.elements[key]; // write the readable option text, not the code
      extras.push(CUSTOM[key].label + ": " + (el && el.selectedOptions ? el.selectedOptions[0].text : v));
    });
    if (extras.length) message = extras.join("\n") + (message ? "\n\n" + message : "");

    add(STANDARD.email, fd.get("email"));
    add(STANDARD.phone, fd.get("phone"));
    add(STANDARD.message, message);
    add(STANDARD.inquiry_type, fd.get("inquiry_type"));
    return fields;
  }

  async function sendToHubSpot(form, fd) {
    const formGuid = guidFor(form);
    const context = { pageUri: location.href, pageName: document.title };
    const hutk = cookie("hubspotutk");
    if (hutk) context.hutk = hutk;

    const res = await fetch(
      "https://api.hsforms.com/submissions/v3/integration/submit/" + CONFIG.portalId + "/" + formGuid,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submittedAt: String(Date.now()), fields: toHubSpotFields(form, fd), context })
      }
    );
    if (res.ok) return;
    let errors = [];
    try { errors = (await res.json()).errors || []; } catch (_) {}
    const err = new Error("HUBSPOT_" + res.status);
    err.types = errors.map((e) => e.errorType);
    console.warn("[HubSpot] submission rejected", res.status, errors);
    throw err;
  }

  // Netlify Forms copy: a free backup inbox (and the only destination until HubSpot is configured).
  function sendToNetlify(fd) {
    return fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(fd).toString()
    }).catch(() => {});
  }

  function friendlyError(types) {
    if (types.includes("INVALID_EMAIL") || types.includes("BLOCKED_EMAIL")) return "Please double-check your email address.";
    if (types.includes("REQUIRED_FIELD")) return "Please fill in the required fields.";
    return "Sorry, that didn't go through. Please call 570-226-3819 and we'll help right away.";
  }

  /* ---------- Wire up every form on the page ---------- */
  document.querySelectorAll("form[data-netlify]").forEach((form) => {
    const ok = form.querySelector(".form-success");
    let bad = form.querySelector(".form-error");
    if (!bad) {
      bad = document.createElement("div");
      bad.className = "form-error";
      bad.setAttribute("role", "alert");
      (ok || form.lastElementChild).before(bad);
    }
    const btn = form.querySelector('[type="submit"]');

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.querySelector('[name="bot-field"]')?.value) return; // honeypot: silently drop bots
      const fd = new FormData(form);
      bad.classList.remove("show");
      ok && ok.classList.remove("show");
      const label = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }

      try {
        const netlify = sendToNetlify(fd);
        if (enabled && guidFor(form)) await sendToHubSpot(form, fd);
        await netlify;
        form.reset();
        ok && ok.classList.add("show");
      } catch (err) {
        bad.textContent = friendlyError(err.types || []);
        bad.classList.add("show");
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = label; }
      }
    });
  });
})();
