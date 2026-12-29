import { describe, it, expect } from "vitest";

import { tiffinCounts } from "@/lib/aggregate";

describe("tiffinCounts", () => {
  it("an ordinary full order is one full", () => {
    expect(tiffinCounts({ tiffin_type: "full", full_qty: null, half_qty: null })).toEqual({
      fulls: 1,
      halves: 0,
    });
  });

  it("an ordinary half order is one half", () => {
    expect(tiffinCounts({ tiffin_type: "half", full_qty: null, half_qty: null })).toEqual({
      fulls: 0,
      halves: 1,
    });
  });

  it("a mixed order counts what is in the basket, not one row", () => {
    // 15 Oct: one order, but 1 full + 1 half. Counting rows would say 1.
    expect(tiffinCounts({ tiffin_type: "mixed", full_qty: 1, half_qty: 1 })).toEqual({
      fulls: 1,
      halves: 1,
    });
  });

  it("handles a mixed order of fulls only", () => {
    expect(tiffinCounts({ tiffin_type: "mixed", full_qty: 2, half_qty: 0 })).toEqual({
      fulls: 2,
      halves: 0,
    });
  });

  it("handles a mixed order of halves only", () => {
    expect(tiffinCounts({ tiffin_type: "mixed", full_qty: 0, half_qty: 3 })).toEqual({
      fulls: 0,
      halves: 3,
    });
  });

  it("does not crash on a mixed row with no counts", () => {
    expect(tiffinCounts({ tiffin_type: "mixed", full_qty: null, half_qty: null })).toEqual({
      fulls: 0,
      halves: 0,
    });
  });
});
