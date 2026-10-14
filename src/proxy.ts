import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { buildCsp, generateCspNonce } from "./lib/security/csp";
import { isSameOriginRequest } from "./backend/core/http/csrf";

// Role-based route guard for BookingPartner.lk (Next.js 16 Proxy Convention)
// Protects internal role portals against unauthorized direct access while
// maintaining seamless developer/mock mode operation.
//
// Also attaches a per-request CSP nonce to every HTML request so the app can
// render without 'unsafe-inline' in script-src. Next.js reads the nonce from
// the `x-nonce` request header (and picks it out of the CSP header we place
// alongside it) and applies it to its own runtime script tags.

// Whole-segment prefix match: "/api/v1/admin" matches itself and "/api/v1/admin/…"
// but NOT sibling routes such as "/api/v1/admin-auth/login".
function isPathWithin(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

// Length-independent constant-time string compare (edge runtime has no
// node:crypto timingSafeEqual). Folds the length difference into the result so
// a mismatch in length does not short-circuit.
function timingSafeEqualStr(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

// Dev-only CORS for the cross-origin Expo Web client (Metro serves the app on
// its own localhost port, e.g. :8081, and calls the API on :3000). Scoped to
// localhost/127.0.0.1 origins and non-production only. The mobile surface is
// Bearer-token based, so credentials are NOT allowed — this never widens the
// cookie/CSRF surface, and it is inert in production.
function devCorsHeaders(request: NextRequest): Headers | null {
  if (process.env.NODE_ENV === "production") return null;
  if (!request.nextUrl.pathname.startsWith("/api/")) return null;
  const origin = request.headers.get("origin");
  if (!origin || !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return null;
  const h = new Headers();
  h.set("Access-Control-Allow-Origin", origin);
  h.set("Vary", "Origin");
  h.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
  h.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, Accept, Idempotency-Key, X-App-Platform, X-App-Version, X-App-Runtime, X-Installation-Id",
  );
  h.set("Access-Control-Max-Age", "600");
  return h;
}

function isNoncedHtmlPath(pathname: string): boolean {
  if (pathname.startsWith("/api/")) return false;
  if (pathname.startsWith("/_next/static/")) return false;
  if (pathname.startsWith("/_next/image")) return false;
  if (pathname === "/favicon.ico") return false;
  return true;
}

interface CspContext {
  nonce: string;
  csp: string;
  headers: Headers;
}

function makeCspContext(request: NextRequest): CspContext | null {
  if (!isNoncedHtmlPath(request.nextUrl.pathname)) return null;
  if (request.headers.has("next-router-prefetch") || request.headers.get("purpose") === "prefetch") return null;
  const nonce = generateCspNonce();
  const csp = buildCsp({ nonce, isProd: process.env.NODE_ENV === "production" });
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  return { nonce, csp, headers };
}

function nextWithCsp(ctx: CspContext | null): NextResponse {
  const res = ctx
    ? NextResponse.next({ request: { headers: ctx.headers } })
    : NextResponse.next();
  if (ctx) res.headers.set("Content-Security-Policy", ctx.csp);
  return res;
}

function stampCsp<T extends NextResponse>(res: T, ctx: CspContext | null): T {
  if (ctx) res.headers.set("Content-Security-Policy", ctx.csp);
  return res;
}

// ── Pre-launch mode (COMING_SOON=1) ─────────────────────────────────────────
// Every public page shows /coming-soon. Staff, the owner portal, APIs, legal
// pages and static files keep working. Owner self-registration opens only
// with the private link the team sends after a phone call:
//   https://bookingpartner.lk/owner-auth/register?code=<OWNER_EARLY_ACCESS_CODE>
const PRELAUNCH_OPEN_PATHS = [
  "/coming-soon", "/admin", "/admin-auth", "/owner", "/owner-auth", "/api", "/_next",
  "/images", "/fonts", "/privacy-policy", "/terms-of-service",
];
const OWNER_EARLY_COOKIE = "bp_owner_early";

function comingSoonGate(request: NextRequest, ctx: CspContext | null): NextResponse | null {
  const { pathname, searchParams } = request.nextUrl;

  if (pathname === "/owner-auth/register") {
    const code = process.env.OWNER_EARLY_ACCESS_CODE;
    const given = searchParams.get("code") ?? request.cookies.get(OWNER_EARLY_COOKIE)?.value;
    if (!code || !given || !timingSafeEqualStr(given, code)) {
      return NextResponse.redirect(new URL("/coming-soon#owners", request.url));
    }
    const res = nextWithCsp(ctx);
    res.cookies.set(OWNER_EARLY_COOKIE, code, { httpOnly: true, secure: true, sameSite: "lax", path: "/owner-auth", maxAge: 7 * 24 * 60 * 60 });
    return res;
  }

  if (PRELAUNCH_OPEN_PATHS.some((base) => isPathWithin(pathname, base))) return null;
  if (/\.[a-z0-9]{2,5}$/i.test(pathname)) return null; // favicon, robots.txt, sitemap.xml, images

  const url = request.nextUrl.clone();
  url.pathname = "/coming-soon";
  url.search = "";
  const res = ctx ? NextResponse.rewrite(url, { request: { headers: ctx.headers } }) : NextResponse.rewrite(url);
  return stampCsp(res, ctx);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const csp = makeCspContext(request);

  // Dev CORS: answer the preflight immediately; stamp the actual response below.
  const cors = devCorsHeaders(request);
  if (cors && request.method === "OPTIONS") {
    return new NextResponse(null, { status: 204, headers: cors });
  }

  // Same-origin (CSRF) enforcement for state-changing API requests. Safe
  // methods, Bearer-authenticated clients and the signed-webhook / OAuth
  // exemptions in csrf.ts pass through; everything else cross-site is
  // rejected before any handler runs.
  if (pathname.startsWith("/api/") && !isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: { code: "CROSS_SITE_REQUEST_BLOCKED", message: "Request origin not allowed." } },
      { status: 403 },
    );
  }

  // Origin lock: when ORIGIN_SHARED_SECRET is set, Cloudflare injects it as the
  // x-origin-auth header. A request to the origin that lacks it did NOT come
  // through the edge, so we reject it before any handler — this is what stops a
  // direct-to-origin request from spoofing cf-connecting-ip to defeat per-IP
  // limits (#84). Only dependency-free liveness is public at the origin.
  const originSecret = process.env.ORIGIN_SHARED_SECRET;
  if (
    originSecret &&
    pathname !== "/api/health/live"
  ) {
    const provided = request.headers.get("x-origin-auth");
    if (!provided || !timingSafeEqualStr(provided, originSecret)) {
      return NextResponse.json(
        { error: { code: "ORIGIN_NOT_VERIFIED", message: "Request did not arrive through the trusted edge." } },
        { status: 403 },
      );
    }
  }

  // Administrative surfaces can be placed behind Cloudflare Access. Access
  // signs the assertion and injects these headers only after its identity
  // policy succeeds; the origin-secret check above prevents header spoofing by
  // clients that bypass Cloudflare.
  if (
    process.env.CLOUDFLARE_ACCESS_REQUIRED === "true" &&
    (pathname.startsWith("/admin") || isPathWithin(pathname, "/api/v1/admin"))
  ) {
    const accessJwt = request.headers.get("cf-access-jwt-assertion");
    const accessIdentity = request.headers.get("cf-access-authenticated-user-email");
    if (!accessJwt || !accessIdentity || !originSecret) {
      return NextResponse.json(
        { error: { code: "ADMIN_EDGE_ACCESS_REQUIRED", message: "Administrative edge authentication required." } },
        { status: 403 },
      );
    }
  }

  // Pre-launch: public pages show the coming-soon page (see comingSoonGate).
  if (process.env.COMING_SOON === "1") {
    const gated = comingSoonGate(request, csp);
    if (gated) return gated;
  }

  // Read auth token or role cookies (supports both mock session cookies and backend auth tokens)
  // Admin portal uses the real HttpOnly admin access-token cookie. Presence
  // check only — requireAdmin verifies the token server-side.
  const adminAccess = request.cookies.get("bp_admin_access")?.value;
  // Owner portal uses the real HttpOnly access-token cookie set at login. This
  // is an OPTIMISTIC presence check only — the Proxy never verifies the token.
  // Every protected owner API independently verifies it (see require-owner /
  // require-active-owner) and enforces owner isolation.
  const ownerAccess = request.cookies.get("bp_owner_access")?.value;
  // Real management access cookie (HttpOnly). Presence is an OPTIMISTIC page
  // guard only; requireManagement() verifies the JWT + session + tier on every
  // protected management API. The tier is NEVER derived from the cookie here.
  const mgmtAccess = request.cookies.get("bp_mgmt_access")?.value;

  // When strict authentication cookie exists and says unauthenticated, redirect to appropriate login gates:

  // 0. Strict API Guard for Admin Endpoints (Fail Closed). Optimistic only —
  // requireAdmin verifies the token server-side.
  if (isPathWithin(pathname, "/api/v1/admin")) {
    const authHeader = request.headers.get("authorization");
    if (!adminAccess && !authHeader) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHENTICATED",
            message: "Admin authentication required.",
          },
          meta: {
            timestamp: new Date().toISOString(),
            requestId: request.headers.get("x-request-id") ?? "unknown",
          },
        },
        { status: 401 },
      );
    }
  }

  // 1. Guard Admin portal — optimistic cookie-presence check only.
  // requireAdmin() performs the authoritative verification on every admin API.
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin-auth")) {
    if (!adminAccess) {
      const loginUrl = new URL("/admin-auth/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return stampCsp(NextResponse.redirect(loginUrl), csp);
    }
  }

  // 2. Guard Bus Owner portal — redirect when no access-token cookie is present.
  if (pathname.startsWith("/owner") && !pathname.startsWith("/owner-auth")) {
    if (!ownerAccess) {
      const loginUrl = new URL("/owner-auth/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return stampCsp(NextResponse.redirect(loginUrl), csp);
    }
  }

  // 3. Guard the management portals (Primary + Sub) — optimistic presence check
  // only. Both portals share the one management access cookie; the backend's
  // requireManagement() derives the authoritative tier from the verified JWT.
  if (pathname.startsWith("/primary-user") || pathname.startsWith("/sub-user")) {
    if (!mgmtAccess) {
      const loginUrl = new URL("/primary-sub-auth/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return stampCsp(NextResponse.redirect(loginUrl), csp);
    }
  }

  // 3a. Inverse guard — when a portal user is already signed in and lands on
  // that portal's *login page* (bookmarked link, back button after signing in
  // via another tab, etc.) send them to the portal home instead of showing
  // an inert sign-in form. This is an optimistic cookie-presence check; if
  // the cookie is stale the destination page's own gate will bounce back.
  // Only the exact /login path is redirected — nested auth flows like
  // /owner-auth/onboarding, /admin-auth/2fa, /primary-sub-auth/reset-password
  // stay reachable so a signed-in user can still complete them.
  // Admin login remains reachable for 2FA enrollment and expired-token recovery.
  if (pathname === "/owner-auth/login" && ownerAccess) {
    return stampCsp(NextResponse.redirect(new URL("/owner/dashboard", request.url)), csp);
  }
  if (pathname === "/primary-sub-auth/login" && mgmtAccess) {
    // Management shares one cookie; the backend derives the tier. Sending
    // both roles to /primary-user is safe — the destination gate rewrites
    // to /sub-user if that's the tier.
    return stampCsp(
      NextResponse.redirect(new URL("/primary-user/dashboard", request.url)),
      csp,
    );
  }

  // 4. Guard customer-authenticated pages. Fast cookie presence check that
  // stops the "flash of protected page" caused by client-side useEffect
  // guards — the redirect happens BEFORE any HTML is streamed. The real
  // verification (JWT signature, session validity, role) still happens
  // server-side inside every API route via requireCustomer / requireBooking-
  // ReadyCustomer, so a forged or expired cookie fails there. Either the
  // short-lived access cookie or the longer-lived refresh cookie is enough
  // at this stage: a valid refresh cookie lets the app refresh silently
  // on the first authenticated fetch.
  const CUSTOMER_PROTECTED_PREFIXES = ["/profile", "/bookings", "/security", "/checkout"] as const;
  const isCustomerProtected = CUSTOMER_PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (isCustomerProtected) {
    const customerAccess = request.cookies.get("bp_customer_access")?.value;
    const customerRefresh = request.cookies.get("bp_customer_refresh")?.value;
    if (!customerAccess && !customerRefresh) {
      const loginUrl = new URL("/login", request.url);
      // /login reads ?from= via safeReturnPath — keep the naming consistent
      // with the other portals in this file.
      loginUrl.searchParams.set("from", pathname);
      const res = NextResponse.redirect(loginUrl, 302);
      res.headers.set("Cache-Control", "no-store");
      return stampCsp(res, csp);
    }
    // Authenticated response must not sit in the browser cache — otherwise
    // pressing "back" after logout still shows the private page.
    const res = nextWithCsp(csp);
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  const finalRes = nextWithCsp(csp);
  if (cors) cors.forEach((value, key) => finalRes.headers.set(key, value));
  return finalRes;
}

export const config = {
  // Include assets and prefetches: all origin traffic must pass the edge lock.
  matcher: ["/:path*"],
};
