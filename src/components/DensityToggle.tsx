"use client";

import { Rows2, Rows3 } from "lucide-react";

const KEY = "tiffinsplit-density";

/**
 * Comfortable / compact rows.
 *
 * Same pattern as the theme switch: the state lives on <html> as a data
 * attribute, set before first paint by the inline script in the root layout, so
 * React never has to read it and there is no hydration mismatch.
 *
 * Only the tables change. The rest of the layout keeps its rhythm, so the app
 * still reads as the same app - it just fits more rows on the screen.
 */
export default function DensityToggle({ className = "" }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const compact = root.getAttribute("data-density") === "compact";
    if (compact) root.removeAttribute("data-density");
    else root.setAttribute("data-density", "compact");
    try {
      localStorage.setItem(KEY, compact ? "comfortable" : "compact");
    } catch {
      // Private mode, or storage disabled. The density still applies for this
      // visit; it just will not be remembered.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      // Generic on purpose: it names the control, not a state React cannot see.
      aria-label="Switch between comfortable and compact rows"
      title="Switch between comfortable and compact rows"
      className={`grid h-9 w-9 cursor-pointer place-items-center rounded-xl border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground ${className}`}
    >
      <Rows3 className="density-icon-comfortable h-[18px] w-[18px]" aria-hidden="true" />
      <Rows2 className="density-icon-compact h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  );
}
