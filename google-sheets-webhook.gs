/**
 * BookingPartner.lk — Launch Waitlist Google Sheets Webhook
 *
 * This Google Apps Script automatically records all "Notify me on launch day"
 * submissions into your private Google Sheet.
 *
 * SETUP INSTRUCTIONS:
 * 1. Open Google Sheets (https://sheets.google.com).
 * 2. Create a new Sheet and name it:
 *    "BookingPartner Launch Waitlist"
 * 3. In the top menu, go to:
 *    Extensions > Apps Script
 * 4. Clear any code in the editor, and paste this ENTIRE file.
 * 5. (Optional) Set your secret password in WEBHOOK_SECRET below, or leave it empty.
 * 6. Click the blue "Deploy" button at the top right > "New deployment".
 * 7. Click the gear icon next to "Select type" and choose "Web app".
 * 8. Configure the deployment settings:
 *    - Description: "BookingPartner Waitlist Webhook"
 *    - Execute as: "Me" (your email)
 *    - Who has access: "Anyone" (crucial so Vercel can deliver webhooks)
 * 9. Click "Deploy". Authorize permissions when prompted by Google.
 * 10. Copy the generated "Web app URL" (it looks like:
 *     https://script.google.com/macros/s/AKfycbx.../exec)
 * 11. In your Vercel Dashboard for this project:
 *     Go to Settings > Environment Variables, and add:
 *     - Name: GOOGLE_SHEETS_WEBHOOK_URL
 *       Value: <your copied Web app URL>
 *     - Name: GOOGLE_SHEETS_WEBHOOK_SECRET
 *       Value: <your secret, if set in step 5>
 * 12. Redeploy or trigger a test submission!
 */

// Optional: If you set a secret in Vercel (GOOGLE_SHEETS_WEBHOOK_SECRET),
// put the same secret string here. Otherwise leave empty.
const WEBHOOK_SECRET = "";

function doPost(e) {
  const lock = LockService.getScriptLock();
  // Wait up to 10 seconds for other concurrent requests to finish
  lock.tryLock(10000);

  try {
    const rawData = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const data = JSON.parse(rawData);

    // Verify secret token if configured
    const expectedSecret = WEBHOOK_SECRET || PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET");
    if (expectedSecret && data.secret !== expectedSecret) {
      return jsonResponse({ error: "Unauthorized: Invalid secret token" }, 401);
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    ensureHeaderRow(sheet);

    const rawPhone = String(data.phone || "").trim().replace(/\D/g, "");
    if (!rawPhone) {
      return jsonResponse({ error: "Phone number is required" }, 400);
    }

    const formattedPhone = data.formattedPhone || formatPhoneNumber(rawPhone);
    const language = String(data.language || "en").toUpperCase();
    const source = String(data.source || "coming_soon_web");
    const ip = String(data.ip || "unknown");
    const timestamp = new Date();

    // Check for existing phone number to prevent duplicates (Idempotent update)
    const existingRow = findExistingPhoneRow(sheet, rawPhone);
    if (existingRow > 0) {
      // Refresh the timestamp, language, and status of the existing user
      sheet.getRange(existingRow, 1).setValue(timestamp);
      sheet.getRange(existingRow, 4).setValue(language);
      sheet.getRange(existingRow, 7).setValue("Re-subscribed / Active");
      return jsonResponse({
        success: true,
        action: "updated",
        phone: formattedPhone,
        message: "Existing subscriber updated"
      });
    }

    // Append new waitlist row
    sheet.appendRow([
      timestamp,
      "'" + rawPhone, // Apostrophe forces Google Sheets to treat as string and preserve 07XXXXXXXX
      formattedPhone,
      language,
      source,
      ip,
      "Pending Launch SMS"
    ]);

    // Format new row nicely (align left, readable font)
    const newRowIndex = sheet.getLastRow();
    sheet.getRange(newRowIndex, 1).setNumberFormat("yyyy-mm-dd hh:mm:ss");

    return jsonResponse({
      success: true,
      action: "added",
      phone: formattedPhone,
      row: newRowIndex
    });
  } catch (err) {
    return jsonResponse({ error: err.message || "Failed to process request" }, 500);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return jsonResponse({
    status: "active",
    service: "BookingPartner.lk Launch Waitlist Webhook",
    timestamp: new Date().toISOString()
  });
}

function ensureHeaderRow(sheet) {
  if (sheet.getLastRow() === 0) {
    const headers = [
      "Timestamp",
      "Raw Mobile (07XXXXXXXX)",
      "Formatted Phone",
      "Language",
      "Source",
      "IP Address",
      "Status"
    ];
    sheet.appendRow(headers);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#0A84FF"); // BookingPartner brand blue
    headerRange.setFontColor("#FFFFFF");
    headerRange.setHorizontalAlignment("center");
    sheet.setFrozenRows(1);
    
    // Auto-fit column widths
    for (let c = 1; c <= headers.length; c++) {
      sheet.autoResizeColumn(c);
    }
  }
}

function findExistingPhoneRow(sheet, rawPhone) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return 0;

  // Read column 2 (Raw Mobile)
  const phoneValues = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
  for (let i = 0; i < phoneValues.length; i++) {
    const val = String(phoneValues[i][0]).replace(/['\s]/g, "");
    if (val === rawPhone) {
      return i + 2; // Row index is 1-based, plus 1 for the header
    }
  }
  return 0;
}

function formatPhoneNumber(num) {
  if (num.length === 10 && num.startsWith("0")) {
    return num.slice(0, 3) + " " + num.slice(3, 6) + " " + num.slice(6);
  }
  return num;
}

function jsonResponse(data, statusCode) {
  const output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}
