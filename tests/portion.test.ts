import { describe, it, expect } from "vitest";

import { portionLabel, portionVariant } from "@/lib/portion";

describe("portionLabel", () => {
  it("leaves an ordinary full tiffin alone", () => {
    expect(portionLabel({ tiffin_type: "full" })).toBe("full");
  });

  it("leaves an ordinary half tiffin alone", () => {
    expect(portionLabel({ tiffin_type: "half" })).toBe("half");
  });

  it("spells out a basket, because 'mixed' alone tells you nothing", () => {
    expect(portionLabel({ tiffin_type: "mixed", full_qty: 1, half_qty: 1 })).toBe("1 full + 1 half");
  });

  it("handles fulls only", () => {
    expect(portionLabel({ tiffin_type: "mixed", full_qty: 2, half_qty: 0 })).toBe("2 full");
  });

  it("handles halves only", () => {
    expect(portionLabel({ tiffin_type: "mixed", full_qty: 0, half_qty: 3 })).toBe("3 half");
  });

  it("falls back to 'mixed' rather than rendering an empty badge", () => {
    // A mixed row with no counts should not be possible - the database check
    // rejects it - but a screen should not show a blank badge if it happens.
    expect(portionLabel({ tiffin_type: "mixed", full_qty: 0, half_qty: 0 })).toBe("mixed");
    expect(portionLabel({ tiffin_type: "mixed" })).toBe("mixed");
  });

  it("ignores counts on a non-mixed order", () => {
    // Guards against a stale count making a plain tiffin read as a basket.
    expect(portionLabel({ tiffin_type: "full", full_qty: 1, half_qty: 1 })).toBe("full");
  });
});

describe("portionVariant", () => {
  it("draws attention to a half and not to a full", () => {
    expect(portionVariant("half")).toBe("warn");
    expect(portionVariant("full")).toBe("secondary");
  });

  it("treats a basket as unremarkable, like a full", () => {
    expect(portionVariant("mixed")).toBe("secondary");
  });
});
