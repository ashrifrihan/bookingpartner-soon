# BookingPartner.lk coming-soon: install

Copy each file to the same path in your repo (D:\booking_partner).

## New files
- src/app/coming-soon/page.tsx, ComingSoon.tsx, copy.ts, coming-soon.css: the page
- src/lib/site-contact.ts: the ONE place for +94 77 200 8364 and support email
- public/brand/*: your wordmark (transparent) and app icon (512/192/96)
- src/backend/modules/launch-waitlist/launch-waitlist.service.ts
- src/app/api/v1/public/launch-waitlist/route.ts
- prisma/migrations/20261014090000_launch_waitlist/migration.sql

## Changed files (replace)
- src/proxy.ts: adds COMING_SOON pre-launch mode
- src/components/layout/Footer.tsx, src/components/contact/ContactCards.tsx, src/app/not-found.tsx:
  fake +94 77 123 4567 replaced with your real number from site-contact.ts

## Steps
1. Paste the model in prisma/launch_waitlist.model.prisma into prisma/schema.prisma.
2. Run the migration (your normal manual migrate step), then `npx prisma generate`.
3. Add to your env (see env.prelaunch.example):
   COMING_SOON=1
   OWNER_EARLY_ACCESS_CODE=<long random string>
4. Delete src/components/coming-soon/ if you copied the earlier version.
5. Build and test:
   - / and /search show the coming-soon page
   - /admin, /owner-auth/login still work
   - /owner-auth/register redirects to /coming-soon#owners
   - /owner-auth/register?code=<your code> opens (send this link to owners after the call)
   - "Notify me" with 0771234567 shows the green thank-you; the same number twice still says thank you; 077123 or 771234567 shows the 10-digit error
6. Launch day: set COMING_SOON=0 (or remove it) and redeploy.

Note: the sign-up box needs CONTACT_ENC_KEY_V1 and CONTACT_BLIND_INDEX_KEY set (you already use them for customer phones).

## Map of Sri Lanka (first routes)
- Copy public/maps/sri-lanka-districts.svg (your district map: Survey Department of Sri Lanka / OCHA via HDX, CC BY-IGO).
- No extra npm package is needed.
- Keep the small credit line under the map; the CC BY-IGO licence requires it.

## Google Sheets Integration (Waitlist "Notify Me" Sync)

1. **Create a Google Sheet**:
   - Go to Google Sheets (https://sheets.google.com).
   - Create a new Sheet and name it: `BookingPartner Launch Waitlist`.
   - Keep access restricted to your Google account.
2. **Set up the Apps Script Webhook**:
   - In your Google Sheet, click `Extensions > Apps Script`.
   - Copy the code from `google-sheets-webhook.gs` and paste it into the editor.
   - Click `Deploy > New deployment`.
   - Click the gear icon next to "Select type" and choose `Web app`.
   - Set:
     - Description: `BookingPartner Waitlist Webhook`
     - Execute as: `Me`
     - Who has access: `Anyone`
   - Click `Deploy` and copy the Web App URL.
3. **Configure Environment Variables in Vercel / Production**:
   - In Vercel Project Settings > Environment Variables, add:
     - `GOOGLE_SHEETS_WEBHOOK_URL` = `<your-copied-web-app-url>`
     - `GOOGLE_SHEETS_WEBHOOK_SECRET` = `<optional-secret-string>`
4. **Test Before Publishing**:
   - Submit a test phone number like `0771234567` on the Coming Soon page.
   - Verify it appears in your Google Sheet immediately.
   - Re-submitting the same number will update the timestamp and language without creating duplicates.

