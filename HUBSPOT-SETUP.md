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
  - Inquiry type (`inquiry_type`: Sales Inquiry / General Question / Phone / walk-in). Set automatically by each website form; staff can pick Phone / walk-in for calls.
  - Current boat (`current_boat`), Current engine (`current_engine`) and Storage type (`storage_type`), for staff to fill in on phone-booked service and storage customers.
- **Forms (built in the Legacy Form Editor, no CAPTCHA, published):**
  - `Website – Sales Inquiry` (`d93bab75-b6d4-4e19-9296-af0fc1ac5af2`): First Name, Last Name, Email, Phone Number, Boat of interest, Trade-in, Financing, Message, Inquiry type (hidden)
  - `Website – General Question` (`3742b073-8dd8-4eab-8c37-c5b32a1325ba`): First Name, Last Name, Email, Message, Inquiry type (hidden)
- **Tested end to end** on Nov 29, 2026: both forms create or update the contact with every field filled.

## If you change a HubSpot form
The website sends exactly the fields listed above. If you remove one of them from a HubSpot form, HubSpot rejects the submission (`FIELD_NOT_IN_FORM_DEFINITION`) and the visitor is asked to call instead. Adding extra optional fields is fine. Don't turn on CAPTCHA (the API refuses forms with it).

The site's forms carry `data-hs-do-not-collect="true"` so HubSpot's tracking code doesn't also capture them as an "Unidentified Form" (that would log every submission twice and put the full name into First Name).

## Good to know
- **Pipelines:** the account is on HubSpot's free tier, which allows one deal pipeline and one ticket pipeline, so the defaults were renamed rather than new ones added.
- **Automation:** use HubSpot workflows (e.g. "Form submission: Website – Sales Inquiry") to email the sales team, assign an owner, or create a deal. Workflows need a paid Marketing or Sales Hub tier; on free, use form notification emails (form → Options → Send submission notifications).
- **Testing:** submit the form on the live site, then check Contacts. If something fails, the visitor sees a message asking them to call, and the browser console logs HubSpot's exact error.
- **Privacy:** the tracking code sets HubSpot cookies. If the client wants a cookie banner, turn on HubSpot's cookie consent banner under Settings → Privacy & Consent.
