# HubSpot setup

The website's own forms (Sales Inquiry and General Question on `contact.html`) send every submission straight into HubSpot as a contact and form submission. The site keeps its design; HubSpot just receives the data. It uses HubSpot's public Forms API, so **no API key or private app is needed**, and nothing secret goes into the code.

Every submission is also saved in **Netlify → Forms** as a backup.

## What the client needs to do in HubSpot (about 15 minutes)

### 1. Find the Hub ID
HubSpot → click the account name (top right) → the **Hub ID** number is shown there (also under Settings → Account details).

### 2. Create two forms
Marketing → Forms → **Create form** → *Embedded form* → Blank template.

**Form A: `Website – Sales Inquiry`**, add these fields:

| Website field | HubSpot property |
| --- | --- |
| Name (first word) | First name |
| Name (rest) | Last name |
| Email | Email |
| Phone | Phone number |
| Anything else? | Message |

**Form B: `Website – General Question`**, add: First name, Last name, Email, Message.

Leave every field **not required** in HubSpot (the website already checks required fields). Publish both forms.

> Important: if a HubSpot form is missing one of the fields above, HubSpot rejects the submission (`FIELD_NOT_IN_FORM_DEFINITION`). Add all of them.

Also check in each form's settings that **CAPTCHA (reCAPTCHA) is off**. The API refuses forms with CAPTCHA on, and the site has its own spam honeypot.

### 3. Copy each form's ID
Open the form → the URL looks like `.../forms/12345678/editor/`**`a1b2c3d4-e5f6-...`**`/edit`. The long ID after `editor/` is the **form GUID**. (Also shown under Share → Embed code as `formId`.)

### 4. Send us the 3 values
- Hub ID
- Sales Inquiry form GUID
- General Question form GUID

We paste them into `assets/js/hubspot.js`:

```js
portalId: "12345678",
forms: {
  quote:   { formGuid: "a1b2c3d4-…" },
  general: { formGuid: "e5f6a7b8-…" }
}
```

That's it. Once deployed, submissions appear under Contacts and under each form's Submissions tab, and the HubSpot tracking code starts recording page views for each contact.

## Optional: separate fields for boat, trade-in and financing

By default, the Sales Inquiry answers for **Boat of interest**, **Trade-in** and **Financing** are written at the top of the contact's **Message**, for example:

```
Boat of interest: 2025 Avalon 25' Catalina
Trade-in: Yes, I have a trade
Financing: Interested in financing
```

To have them as their own filterable contact properties instead:

1. Settings → Properties → Contact properties → **Create property** (group: Contact information):
   - `Boat of interest`: internal name **`boat_of_interest`**, single-line text
   - `Trade-in`: internal name **`trade_in`**, single-line text
   - `Financing`: internal name **`financing_interest`**, single-line text
2. Add those three properties to the **Sales Inquiry** form and republish.
3. Tell us, and we set `useCustomProperties: true` in `assets/js/hubspot.js`.

Do step 3 only after steps 1–2, or HubSpot will reject submissions.

## Good to know
- **Automation:** use HubSpot workflows (e.g. "Form submission: Website – Sales Inquiry") to email the sales team, assign an owner, or create a deal.
- **Testing:** submit the form on the live site, then check Contacts. If something fails, the visitor sees a message asking them to call, and the browser console logs HubSpot's exact error.
- **Privacy:** the tracking code sets HubSpot cookies. If the client wants a cookie banner, turn on HubSpot's cookie consent banner under Settings → Privacy & Consent.
