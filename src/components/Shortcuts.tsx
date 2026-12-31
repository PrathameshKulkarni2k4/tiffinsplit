"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

/**
 * Two keyboard shortcuts, global:
 *
 *   /  focuses the Orders search box (only when that box is on the page)
 *   n  opens Log a tiffin
 *
 * Ignored while typing in a field, and when a modifier is held - Ctrl+N and
 * Cmd+N belong to the browser.
 */
export default function Shortcuts() {
  const router = useRouter();

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      const typing =
        !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);

      if (e.key === "/" && !typing) {
        const box = document.getElementById("orders-search") as HTMLInputElement | null;
        if (box) {
          e.preventDefault();
          box.focus();
        }
        return;
      }

      if ((e.key === "n" || e.key === "N") && !typing) {
        e.preventDefault();
        router.push("/today");
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return null;
}
