import { afterEach, describe, expect, it, vi } from "vitest";

import { MONTH_COOKIE, currentMonthLabel, monthRange, resolveMonth } from "@/lib/month";

afterEach(() => {
  vi.useRealTimers();
});

describe("monthRange", () => {
  it("returns the first and last day of a normal month", () => {
    expect(monthRange("2026-10")).toEqual({
      start: "2026-10-01",
      end: "2026-10-31",
      label: "2026-10",
    });
  });

  it("knows February in a leap year", () => {
    expect(monthRange("2028-02").end).toBe("2028-02-29");
  });

  it("knows February in a non-leap year", () => {
    expect(monthRange("2026-02").end).toBe("2026-02-28");
  });

  it("does not throw on a garbage month - it falls back to the current one", () => {
    // This is the bug: monthRange("abc") used to reach Date.UTC as NaN and
    // throw on toISOString, turning a malformed link into a 500 page.
    expect(() => monthRange("abc")).not.toThrow();
    expect(monthRange("abc").label).toBe(currentMonthLabel());
  });

  it("rejects month 13 instead of silently rolling into next year", () => {
    // monthRange("2026-13") used to return January 2027.
    expect(monthRange("2026-13").label).toBe(currentMonthLabel());
  });

  it("rejects a month key with extra characters", () => {
    expect(monthRange("2026-10-01").label).toBe(currentMonthLabel());
    expect(monthRange("2026-1").label).toBe(currentMonthLabel());
  });

  it("with no argument, uses the current month", () => {
    expect(monthRange().label).toBe(currentMonthLabel());
  });
});

describe("resolveMonth", () => {
  it("lets the URL win over the cookie", () => {
    expect(resolveMonth("2026-10", "2026-08")).toBe("2026-10");
  });

  it("falls through to the cookie when the URL has no month", () => {
    expect(resolveMonth(undefined, "2026-08")).toBe("2026-08");
    expect(resolveMonth(null, "2026-08")).toBe("2026-08");
    expect(resolveMonth("", "2026-08")).toBe("2026-08");
  });

  it("rejects an invalid URL month and uses the cookie instead", () => {
    // ?month is user input: a typed link must not beat a good cookie, and
    // must never throw.
    expect(resolveMonth("abc", "2026-08")).toBe("2026-08");
    expect(resolveMonth("2026-13", "2026-08")).toBe("2026-08");
    expect(resolveMonth("2026-1", "2026-08")).toBe("2026-08");
  });

  it("ignores an invalid cookie and falls back to the current month", () => {
    // The cookie is user input too - editable in devtools.
    expect(resolveMonth(undefined, "abc")).toBe(currentMonthLabel());
    expect(resolveMonth(undefined, "2026-13")).toBe(currentMonthLabel());
    expect(resolveMonth("nope", "nope")).toBe(currentMonthLabel());
  });

  it("uses the current month when neither is given", () => {
    expect(resolveMonth()).toBe(currentMonthLabel());
    expect(resolveMonth(undefined, undefined)).toBe(currentMonthLabel());
    expect(resolveMonth(null, null)).toBe(currentMonthLabel());
    expect(resolveMonth("", "")).toBe(currentMonthLabel());
  });

  it("returns the same month the cookie name is exported as", () => {
    expect(MONTH_COOKIE).toBe("ts-month");
  });
});

describe("currentMonthLabel", () => {
  it("is in the YYYY-MM shape", () => {
    expect(currentMonthLabel()).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
  });

  it("uses the India date, not the UTC date, on the 1st of a month", () => {
    // 2026-12-31 19:00 UTC is 2027-01-01 00:30 in IST.
    // The server runs in UTC, so the old `new Date().getMonth()` returned
    // "2026-12" here - the previous month, for a user whose month is January.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-31T19:00:00Z"));
    expect(currentMonthLabel()).toBe("2027-01");
  });

  it("stays on the same month during normal working hours", () => {
    // 2026-12-15 12:00 UTC = 17:30 IST.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-15T12:00:00Z"));
    expect(currentMonthLabel()).toBe("2026-12");
  });
});
