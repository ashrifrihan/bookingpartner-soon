// /api/launch-waitlist.js
// Vercel Serverless Function to handle Launch Waitlist signups and sync with Google Sheets

export default async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS, GET");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method === "GET") {
    return res.status(200).json({ status: "ok", endpoint: "/api/launch-waitlist" });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    let body = req.body;
    if (!body || typeof body === "string" || Buffer.isBuffer(body)) {
      if (typeof body === "string") {
        try { body = JSON.parse(body); } catch (_) { body = {}; }
      } else if (Buffer.isBuffer(body)) {
        try { body = JSON.parse(body.toString("utf8")); } catch (_) { body = {}; }
      } else {
        // Read stream if body was not pre-parsed
        body = await new Promise((resolve) => {
          let chunks = "";
          req.on("data", (c) => { chunks += c; });
          req.on("end", () => {
            try { resolve(JSON.parse(chunks || "{}")); } catch (_) { resolve({}); }
          });
          req.on("error", () => resolve({}));
        });
      }
    }

    body = body || {};
    const rawPhone = String(body.phone || "").trim().replace(/\D/g, "");

    // Validate Sri Lankan 10-digit mobile number: 07XXXXXXXX
    if (!/^07\d{8}$/.test(rawPhone)) {
      return res.status(400).json({
        error: "Enter your 10-digit mobile number, like 0771234567."
      });
    }

    const clientIp =
      (req.headers["x-forwarded-for"] ? String(req.headers["x-forwarded-for"]).split(",")[0].trim() : null) ||
      req.headers["x-real-ip"] ||
      (req.socket ? req.socket.remoteAddress : "unknown") ||
      "unknown";

    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    const webhookSecret = process.env.GOOGLE_SHEETS_WEBHOOK_SECRET;

    const formattedPhone = `${rawPhone.slice(0, 3)} ${rawPhone.slice(3, 6)} ${rawPhone.slice(6)}`;
    const maskedPhone = `${rawPhone.slice(0, 3)} ••• ••${rawPhone.slice(-2)}`;

    let sheetStatus = "not_configured";

    if (webhookUrl) {
      try {
        const sheetResponse = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: rawPhone,
            formattedPhone: formattedPhone,
            language: body.language || "en",
            source: "coming_soon_web",
            ip: clientIp,
            secret: webhookSecret || undefined,
            timestamp: new Date().toISOString()
          }),
        });

        if (sheetResponse.ok) {
          sheetStatus = "synced";
        } else {
          sheetStatus = "webhook_http_" + sheetResponse.status;
          console.error("Google Sheets webhook error status:", sheetResponse.status);
        }
      } catch (err) {
        sheetStatus = "webhook_error";
        console.error("Failed to forward to Google Sheets webhook:", err);
      }
    }

    return res.status(200).json({
      ok: true,
      joined: true,
      phone: maskedPhone,
      sheetStatus: sheetStatus
    });
  } catch (err) {
    console.error("Error in /api/launch-waitlist:", err);
    return res.status(500).json({
      error: "Internal server error",
      details: err && err.message ? err.message : String(err)
    });
  }
}
