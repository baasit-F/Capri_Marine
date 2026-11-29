/* Capri Marine — HubSpot integration
   Sends the site's own forms straight into HubSpot through the public Forms API
   (no API key needed; the endpoint allows browser CORS requests), and loads the
   HubSpot tracking code so each contact shows which pages they viewed.

   SETUP: fill in portalId and each formGuid below. See HUBSPOT-SETUP.md.
   Until portalId is set, forms keep working through Netlify Forms only. */
(function () {
  const CONFIG = {
    portalId: "",            // e.g. "12345678"  (HubSpot → Settings → Account details → Hub ID)
    loadTrackingCode: true,  // page-view tracking + attributes submissions to the visitor

    // Set true once the custom contact properties in HUBSPOT-SETUP.md exist and are
    // added to the HubSpot form. While false, those answers are written into the
    // contact's Message field instead, so nothing is lost and no setup is required.
    useCustomProperties: false,

    forms: {
      // key = the <form name="…"> on the site
      quote:   { formGuid: "" },   // HubSpot form: "Website – Sales Inquiry"
      general: { formGuid: "" }    // HubSpot form: "Website – General Question"
    }
  };

  // Site field → HubSpot contact property. "name" is split into firstname/lastname.
  const CUSTOM = {
    boat:      { prop: "boat_of_interest",   label: "Boat of interest" },
    trade:     { prop: "trade_in",           label: "Trade-in" },
    financing: { prop: "financing_interest", label: "Financing" }
  };
  const STANDARD = { email: "email", phone: "phone", message: "message" };

  const enabled = /^\d+$/.test(CONFIG.portalId);
  window.CAPRI_HUBSPOT = { enabled, config: CONFIG };

  /* ---------- Tracking code ---------- */
  if (enabled && CONFIG.loadTrackingCode && !document.getElementById("hs-script-loader")) {
    const s = document.createElement("script");
    s.id = "hs-script-loader";
    s.async = true;
    s.defer = true;
    s.src = "https://js.hs-scripts.com/" + CONFIG.portalId + ".js";
    document.head.appendChild(s);
  }

  const cookie = (name) => {
    const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : undefined;
  };

  /* ---------- Build the HubSpot payload from a site form ---------- */
  function toHubSpotFields(fd) {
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
      if (CONFIG.useCustomProperties) add(CUSTOM[key].prop, v);
      else extras.push(CUSTOM[key].label + ": " + v);
    });
    if (extras.length) message = extras.join("\n") + (message ? "\n\n" + message : "");

    add(STANDARD.email, fd.get("email"));
    add(STANDARD.phone, fd.get("phone"));
    add(STANDARD.message, message);
    return fields;
  }

  async function sendToHubSpot(form, fd) {
    const formCfg = CONFIG.forms[form.getAttribute("name")];
    if (!formCfg || !formCfg.formGuid) throw new Error("NO_FORM_GUID");
    const context = { pageUri: location.href, pageName: document.title };
    const hutk = cookie("hubspotutk");
    if (hutk) context.hutk = hutk;

    const res = await fetch(
      "https://api.hsforms.com/submissions/v3/integration/submit/" + CONFIG.portalId + "/" + formCfg.formGuid,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submittedAt: String(Date.now()), fields: toHubSpotFields(fd), context })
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
        if (enabled) await sendToHubSpot(form, fd);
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
