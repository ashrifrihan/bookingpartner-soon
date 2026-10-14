# BookingPartner.lk Coming Soon & Launch Waitlist

Live Coming Soon landing page with interactive early-access waitlist, route animations, multi-language support (English, Sinhala, Tamil), and automatic Google Sheets sync.

## Project Structure

- `index.html` — The main standalone Coming Soon landing page (served at `/` on Vercel).
- `preview-coming-soon.html` — Standalone preview version with all styles and scripts embedded.
- `api/launch-waitlist.js` — Vercel serverless function that handles waitlist submissions and syncs with Google Sheets.
- `google-sheets-webhook.gs` — Google Apps Script webhook code to store waitlist submissions into your private Google Sheet.
- `vercel.json` — Vercel routing configuration for clean URLs, static assets, and API rewrites.
- `public/brand/` — Wordmarks and application icons.
- `public/maps/` — Sri Lanka district map vector assets.
- `INSTALL.md` — Detailed installation and integration instructions.

---

## Google Sheets Integration Setup

To automatically collect and store all "Notify me" submissions into Google Sheets:

1. **Create your Google Sheet**:
   - Open [Google Sheets](https://sheets.google.com).
   - Create a new Sheet and name it: `BookingPartner Launch Waitlist`.
   - Keep permissions private to your account.

2. **Deploy the Webhook**:
   - In Google Sheets, navigate to: `Extensions > Apps Script`.
   - Paste the code from [`google-sheets-webhook.gs`](google-sheets-webhook.gs).
   - Click **Deploy > New deployment**.
   - Under type, select **Web app**.
   - Settings:
     - **Description**: `BookingPartner Waitlist Webhook`
     - **Execute as**: `Me`
     - **Who has access**: `Anyone`
   - Click **Deploy** and copy your **Web app URL** (`https://script.google.com/macros/s/.../exec`).

3. **Configure Vercel Environment Variables**:
   - In your Vercel Project Dashboard:
     - Navigate to **Settings > Environment Variables**.
     - Add `GOOGLE_SHEETS_WEBHOOK_URL` = `<your-copied-web-app-url>`.
     - (Optional) Add `GOOGLE_SHEETS_WEBHOOK_SECRET` = `<your-secret-key>`.
   - Redeploy or trigger a test submission.

4. **Verify**:
   - Enter a test 10-digit Sri Lankan phone number (e.g. `0771234567`) on the website.
   - Check that it appears in your Google Sheet immediately with timestamp, formatted number, language, and status.
   - Duplicates are handled cleanly (the row is updated rather than adding duplicate rows).
