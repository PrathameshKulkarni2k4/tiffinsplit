import { cookies } from "next/headers";

import { MONTH_COOKIE, resolveMonth } from "@/lib/month";

/**
 * Resolves the month for a server page: URL ?month, then the ts-month cookie,
 * then the current month. Server-only - the cookie half needs next/headers, and
 * keeping it here leaves src/lib/month.ts pure and importable from tests.
 *
 * Next 14's cookies() is synchronous.
 */
export function resolveMonthFromRequest(urlMonth?: string | null): string {
  const cookieMonth = cookies().get(MONTH_COOKIE)?.value;
  return resolveMonth(urlMonth, cookieMonth);
}
