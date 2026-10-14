-- Pre-launch SMS waitlist. Phones are encrypted like customer/owner phones;
-- the blind index stops duplicates without storing the number in plain text.
CREATE TABLE launch_waitlist (
  id TEXT PRIMARY KEY,
  "phoneCiphertext" TEXT NOT NULL,
  "phoneIv" TEXT NOT NULL,
  "phoneAuthTag" TEXT NOT NULL,
  "phoneKeyVersion" INTEGER NOT NULL,
  "phoneBlindIndex" TEXT NOT NULL UNIQUE,
  "phoneLast4" TEXT NOT NULL CHECK ("phoneLast4" ~ '^[0-9]{4}$'),
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en','si','ta')),
  source TEXT NOT NULL DEFAULT 'coming_soon',
  "consentVersion" TEXT NOT NULL,
  "consentAt" TIMESTAMP(6) NOT NULL,
  "createdAt" TIMESTAMP(6) NOT NULL,
  "notifiedAt" TIMESTAMP(6),
  "optedOutAt" TIMESTAMP(6)
);
-- The launch-day SMS job reads only people not yet notified and not opted out.
CREATE INDEX launch_waitlist_pending_idx ON launch_waitlist("createdAt")
  WHERE "notifiedAt" IS NULL AND "optedOutAt" IS NULL;
