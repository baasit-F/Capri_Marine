# HubSpot setup

The website's own forms (Sales Inquiry and General Question on `contact.html`) send every submission straight into HubSpot as a contact and form submission. The site keeps its design; HubSpot just receives the data. It uses HubSpot's public Forms API, so **no API key or private app is needed**, and nothing secret goes into the code.

Every submission is also saved in **Netlify → Forms** as a backup.

## Already done

- **Account:** "capri marine", Hub ID **248183835** (na2 data center), set in `assets/js/hubspot.js`.
- **Tracking code:** loads on every page, so contacts show which pages they viewed.
- **Pipelines:** deals use **Boat Sales** (New Inquiry → Contacted → Showing / Sea Trial → Quote Sent → Financing & Trade-In → Won (Delivered) / Lost). Tickets use **Service & Storage** (New Call → Scheduled → In Shop → Waiting on Parts → Ready for Pickup → Closed) for phone-booked service.
- **Contact properties created:**
  - Boat of interest (`boat_of_interest`)
  - Trade-in (`trade_in`: No trade-in / Yes, has a trade)
  - Financing (`financing_interest`: Not sure yet / Interested in financing / Paying cash)
  - Current boat (`current_boat`), Current engine (`current_engine`) and Storage type (`storage_type`), for staff to fill in on phone-booked service and storage customers.

## Left to do: create the two forms (about 10 minutes)

The HubSpot connector can't create forms, so this step is done in HubSpot itself.

Marketing → Forms → **Create form** → *Embedded form* → Blank template.

**Form A: `Website – Sales Inquiry`**, add these fields:

| Website field | HubSpot property |
| --- | --- |
| Name (first word) | First Name |
| Name (rest) | Last Name |
| Email | Email |
| Phone | Phone Number |
| Boat of interest | Boat of interest |
| Trade-in? | Trade-in |
| Financing? | Financing |
| Anything else? | Message |

**Form B: `Website – General Question`**, add: First Name, Last Name, Email, Message.

Then, for **both** forms:
- Leave every field **not required** in HubSpot. The website already checks required fields.
- Make sure **CAPTCHA is off** (form Options/Settings). The API rejects forms with CAPTCHA on, and the site has its own spam honeypot.
- **Publish** (Update) the form.

> Important: if a HubSpot form is missing one of the fields above, HubSpot rejects the submission (`FIELD_NOT_IN_FORM_DEFINITION`) and the visitor is asked to call instead. Add all of them.

### Send us each form's ID
Open the form. The URL looks like `.../forms/248183835/editor/`**`a1b2c3d4-e5f6-...`**`/edit`; the long ID after `editor/` is the **form GUID**. (Also shown under Share → Embed code as `formId`.)

We paste them into `assets/js/hubspot.js`:

```js
forms: {
  quote:   { formGuid: "a1b2c3d4-…" },
  general: { formGuid: "e5f6a7b8-…" }
}
```

Until a form's GUID is filled in, that form keeps working through Netlify only.

## Good to know
- **Pipelines:** the account is on HubSpot's free tier, which allows one deal pipeline and one ticket pipeline, so the defaults were renamed rather than new ones added.
- **Automation:** use HubSpot workflows (e.g. "Form submission: Website – Sales Inquiry") to email the sales team, assign an owner, or create a deal. Workflows need a paid Marketing or Sales Hub tier; on free, use form notification emails (form → Options → Send submission notifications).
- **Testing:** submit the form on the live site, then check Contacts. If something fails, the visitor sees a message asking them to call, and the browser console logs HubSpot's exact error.
- **Privacy:** the tracking code sets HubSpot cookies. If the client wants a cookie banner, turn on HubSpot's cookie consent banner under Settings → Privacy & Consent.
