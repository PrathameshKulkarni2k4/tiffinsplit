"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The links the bottom tab bar already has. They only appear in the menu on
 * desktop - on a phone the tab bar is right there, and listing them twice is
 * the same five destinations in two places.
 */
const TAB_LINKS = [
  { href: "/today", label: "Today" },
  { href: "/orders", label: "Orders" },
  { href: "/bills", label: "Bills" },
  { href: "/vendors", label: "Messes owed" },
  { href: "/messes", label: "Messes" },
];

/**
 * The one control in the header: a hamburger that opens a glass menu.
 *
 * Everything that used to be spread across the header - five nav links, the
 * theme switch, sign out - is in here. The panel is the same chrome glass as
 * the bar (same rim, same blur, same radius), and it grows out of the corner
 * the button sits in, so it reads as coming from the button.
 *
 * Closes on Escape, on a click outside, and on navigation.
 */
export default function MenuButton({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);

  // A route change closes it - otherwise it stays over the new page.
  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function onDown(e: PointerEvent) {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // The tab links come first and are desktop-only; the rest are always shown.
  const links = [
    ...TAB_LINKS.map((l) => ({ ...l, desktopOnly: true })),
    { href: "/months", label: "Month by month", desktopOnly: false },
    ...(isAdmin ? [{ href: "/members", label: "Members", desktopOnly: false }] : []),
    { href: "/settings", label: "Settings", desktopOnly: false },
  ];

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className="grid h-9 w-9 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
      >
        {open ? (
          <X className="h-[20px] w-[20px]" aria-hidden="true" />
        ) : (
          <Menu className="h-[20px] w-[20px]" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="menu-pop chrome-glass absolute right-0 top-[calc(100%+10px)] z-30 w-56 rounded-[28px] border p-1.5 shadow-lift"
        >
          {links.map((it) => {
            const active = pathname === it.href || pathname.startsWith(it.href + "/");
            return (
              <Link
                key={it.href}
                href={it.href}
                role="menuitem"
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2.5 text-[0.95rem] font-medium transition-colors hover:no-underline",
                  it.desktopOnly ? "hidden md:block" : "block",
                  active ? "bg-accent text-accent-foreground" : "text-foreground hover:bg-accent",
                )}
              >
                {it.label}
              </Link>
            );
          })}
          <form action="/auth/signout" method="post" className="mt-1 border-t pt-1">
            <button
              type="submit"
              role="menuitem"
              className="block w-full cursor-pointer rounded-full border-0 bg-transparent px-4 py-2.5 text-left text-[0.95rem] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
