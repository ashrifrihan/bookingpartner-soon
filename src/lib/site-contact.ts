// ─── site-contact.ts ─────────────────────────────────────────────────────────
// The ONE place for public contact details. Footer, Contact page, 404 page,
// coming-soon page and error-message help lines all read from here, so a
// number change is a one-line edit.
// ─────────────────────────────────────────────────────────────────────────────

const OWNER_WHATSAPP_TEXT = "Hi BookingPartner, I'm a bus owner and I'd like early access.";
const SUPPORT_WHATSAPP_TEXT = "Hello BookingPartner, I need help with my bus booking";

/** Bus-owner early access + general support line (calls and WhatsApp). */
// Shown to people in local 10-digit format. Links keep the international form
// only because tel: and WhatsApp (wa.me) need it to work from any phone.
export const OWNER_CONTACT = {
  display: "077 200 8364",
  local: "0772008364",
  e164: "+94772008364",
  telHref: "tel:+94772008364",
  whatsappOwnerUrl: `https://wa.me/94772008364?text=${encodeURIComponent(OWNER_WHATSAPP_TEXT)}`,
} as const;

export const SUPPORT_CONTACT = {
  phoneDisplay: OWNER_CONTACT.display,
  phoneE164: OWNER_CONTACT.e164,
  telHref: OWNER_CONTACT.telHref,
  whatsappUrl: `https://wa.me/94772008364?text=${encodeURIComponent(SUPPORT_WHATSAPP_TEXT)}`,
  email: "support@bookingpartner.lk",
  mailtoHref: "mailto:support@bookingpartner.lk",
} as const;
