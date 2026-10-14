// POST /api/v1/public/launch-waitlist — "Get one SMS on launch day".
// Same-origin only (proxy CSRF check), rate limited, never reveals whether a
// number was already on the list.
import type { NextRequest } from "next/server";
import { withRequestId } from "@/backend/core/http/with-request-id";
import { withLogging } from "@/backend/core/http/with-logging";
import { withErrorHandling } from "@/backend/core/http/with-error-handling";
import { ok } from "@/backend/core/http/api-response";
import { getClientIp } from "@/backend/core/http/client-info";
import { readJsonBody } from "@/backend/core/validation/zod-validator";
import { joinLaunchWaitlist } from "@/backend/modules/launch-waitlist/launch-waitlist.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = withRequestId(
  withLogging(
    withErrorHandling(async (request: NextRequest) => {
      await joinLaunchWaitlist(await readJsonBody(request), getClientIp(request) ?? "unknown");
      return ok({ joined: true }, { headers: { "Cache-Control": "no-store" } });
    }),
  ),
);
