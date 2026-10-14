// ─── launch-waitlist.service.ts ──────────────────────────────────────────────
// "Get one SMS on launch day" sign-ups from /coming-soon.
//  • Sri Lankan mobiles only, typed as 10 digits (07XXXXXXXX). Stored in the
//    same +94 form as other tables so SMS sending and duplicate checks match.
//  • Phone encrypted with the same contact crypto as customers and owners.
//  • Idempotent: joining twice updates language and consent, never duplicates.
//  • The reply never says whether a number was already on the list.
//  • Rate limited per IP (generous, mobile carriers share IPs) and per number.
// ─────────────────────────────────────────────────────────────────────────────

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "../../infrastructure/database/prismaClient";
import { contactBlindIndex, protectContact } from "../../core/security/contact-field.crypto";
import { ActionRateLimiter } from "../../core/security/action-rate-limiter";
import { normalizeSriLankanPhone } from "../../core/utils/phone.util";
import { ValidationError } from "../../core/errors/validation-error";

/** Bump when the consent sentence on the page changes. */
export const LAUNCH_CONSENT_VERSION = "launch-sms-v1";

const perIp = new ActionRateLimiter(30, 10 * 60, "launch waitlist");
const perPhone = new ActionRateLimiter(3, 24 * 60 * 60, "launch waitlist number");

const joinSchema = z.object({
  phone: z.string().trim().regex(/^07\d{8}$/, "Enter your 10-digit mobile number, like 0771234567."),
  language: z.enum(["en", "si", "ta"]).default("en"),
  consent: z.literal(true),
});

export async function joinLaunchWaitlist(body: unknown, clientIp: string): Promise<void> {
  const parsed = joinSchema.safeParse(body);
  if (!parsed.success) {
    throw new ValidationError("Enter a mobile number like 077 123 4567.", z.flattenError(parsed.error).fieldErrors);
  }

  await perIp.consume(`ip:${clientIp}`);
  const phone = normalizeSriLankanPhone(parsed.data.phone); // throws ValidationError for non-mobiles
  await perPhone.consume(`phone:${phone}`);

  const now = new Date();
  const blindIndex = contactBlindIndex(phone, "phone");
  const id = randomUUID();
  const protectedPhone = protectContact(phone, "phone", `launch_waitlist:${id}`);

  await prisma.launch_waitlist.upsert({
    where: { phoneBlindIndex: blindIndex },
    create: {
      id,
      phoneCiphertext: protectedPhone.cipher.ciphertext,
      phoneIv: protectedPhone.cipher.iv,
      phoneAuthTag: protectedPhone.cipher.authTag,
      phoneKeyVersion: protectedPhone.cipher.keyVersion,
      phoneBlindIndex: blindIndex,
      phoneLast4: phone.slice(-4),
      language: parsed.data.language,
      source: "coming_soon",
      consentVersion: LAUNCH_CONSENT_VERSION,
      consentAt: now,
      createdAt: now,
    },
    // Re-joining refreshes consent and language, and undoes an earlier opt-out.
    update: { language: parsed.data.language, consentVersion: LAUNCH_CONSENT_VERSION, consentAt: now, optedOutAt: null },
  });
}

/** For the admin dashboard card: how many people are waiting. */
export async function countLaunchWaitlist(): Promise<{ total: number; pending: number }> {
  const [total, pending] = await Promise.all([
    prisma.launch_waitlist.count({ where: { optedOutAt: null } }),
    prisma.launch_waitlist.count({ where: { optedOutAt: null, notifiedAt: null } }),
  ]);
  return { total, pending };
}
