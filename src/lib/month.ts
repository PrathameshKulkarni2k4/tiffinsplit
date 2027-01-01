import { todayISO } from "@/lib/format";

/** A month key is exactly "YYYY-MM" - nothing else is a month. */
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * The current month in India, as "YYYY-MM".
 *
 * Not `new Date().getMonth()`: the server runs in UTC, so between 00:00 and
 * 05:30 IST on the 1st of a month that returns the previous month. This is an
 * Indian app and its users are in IST, so the default month has to be theirs.
 */
export function currentMonthLabel() {
  return todayISO().slice(0, 7);
}

/**
 * The cookie that remembers the month the user last picked, so it sticks when
 * they move to a tab whose URL does not carry ?month.
 */
export const MONTH_COOKIE = "ts-month";

/**
 * Which month a screen should show.
 *
 * Order: the URL's ?month, then the remembered cookie, then the current month.
 * Both inputs are user input - the URL can be typed, the cookie can be edited -
 * so each one is validated on its own and an invalid value falls through to the
 * next source instead of throwing. Pure and free of Next imports so it can be
 * tested without a server.
 */
export function resolveMonth(urlMonth?: string | null, cookieMonth?: string | null): string {
  if (urlMonth && MONTH_RE.test(urlMonth)) return urlMonth;
  if (cookieMonth && MONTH_RE.test(cookieMonth)) return cookieMonth;
  return currentMonthLabel();
}

/** Returns the ISO date range (first and last day) for a "YYYY-MM" month. */
export function monthRange(month?: string) {
  // `month` comes from the URL, so it is user input. Anything that is not
  // YYYY-MM falls back to the current month rather than being handed to
  // Date.UTC - where "abc" becomes NaN, toISOString() throws, and a malformed
  // link turns into a 500 page. "2026-13" is worse: it silently rolls into
  // January 2027.
  const label = month && MONTH_RE.test(month) ? month : currentMonthLabel();
  const year = Number(label.slice(0, 4));
  const mon = Number(label.slice(5, 7)) - 1;

  const first = new Date(Date.UTC(year, mon, 1));
  const last = new Date(Date.UTC(year, mon + 1, 0));
  const iso = (d: Date) => d.toISOString().slice(0, 10);

  return { start: iso(first), end: iso(last), label };
}
