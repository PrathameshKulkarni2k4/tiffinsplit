"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarPlus,
  FileText,
  IndianRupee,
  List,
  Store,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

const TABS: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/today", label: "Today", Icon: CalendarPlus },
  { href: "/orders", label: "Orders", Icon: List },
  { href: "/bills", label: "Bills", Icon: FileText },
  { href: "/vendors", label: "Owed", Icon: IndianRupee },
  { href: "/messes", label: "Messes", Icon: Store },
];

/**
 * Bottom tab bar, small screens only.
 *
 * The selection is a lens that follows the finger, the way the iOS 26 tab bar
 * does: press anywhere on the bar and the highlight appears under your finger,
 * drag and it tracks you, lift and the tab you are over becomes the one you
 * opened. It is a drag, not a row of buttons that each jump on tap.
 *
 * Tap still works - a press and release on the same tab is a normal Link click.
 * The pointer handlers only take over once the finger has actually moved.
 */
/** How much wider the lens gets while it is being dragged. */
const STRETCH = 1.18;

export default function TabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const nav = React.useRef<HTMLElement>(null);
  const moved = React.useRef(false);
  const [drag, setDrag] = React.useState(false);
  const [lens, setLens] = React.useState<{ x: number; w: number } | null>(null);
  const [under, setUnder] = React.useState<number>(-1);

  const activeIndex = TABS.findIndex(
    (t) => pathname === t.href || pathname.startsWith(t.href + "/"),
  );

  const tabRects = React.useCallback(() => {
    const el = nav.current;
    if (!el) return [] as DOMRect[];
    return Array.from(el.querySelectorAll<HTMLElement>("[data-tab]")).map((t) =>
      t.getBoundingClientRect(),
    );
  }, []);

  const indexAt = React.useCallback((clientX: number, rects: DOMRect[]) => {
    for (let i = 0; i < rects.length; i++) {
      if (clientX >= rects[i].left && clientX <= rects[i].right) return i;
    }
    return -1;
  }, []);

  // Sit on the active tab whenever the route changes or the bar resizes.
  React.useEffect(() => {
    function place() {
      const el = nav.current;
      const rects = tabRects();
      if (!el || activeIndex < 0 || !rects[activeIndex]) return;
      const base = el.getBoundingClientRect().left;
      setLens({ x: rects[activeIndex].left - base, w: rects[activeIndex].width });
    }
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [pathname, activeIndex, tabRects]);

  function onPointerDown(e: React.PointerEvent) {
    const el = nav.current;
    if (!el) return;
    const rects = tabRects();
    const i = indexAt(e.clientX, rects);
    if (i < 0) return;
    moved.current = false;
    setDrag(true);
    setUnder(i);
    setLens({ x: rects[i].left - el.getBoundingClientRect().left, w: rects[i].width });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    const el = nav.current;
    if (!el || !drag) return;
    const rects = tabRects();
    const i = indexAt(e.clientX, rects);
    if (i < 0) return;
    moved.current = true;
    setUnder(i);
    // The lens centres on the finger - that is the part that reads as "follows".
    // While dragging the lens stretches horizontally - a blob being pulled -
    // and stays centred on the finger.
    const w = rects[i].width * STRETCH;
    setLens({ x: e.clientX - w / 2 - el.getBoundingClientRect().left, w });
  }

  // Put the lens back on the active tab. Called when a drag ends somewhere
  // that is not a tab, or is cancelled - without it the lens stays stranded
  // wherever the finger left it.
  function settle() {
    const el = nav.current;
    if (!el || activeIndex < 0) return;
    const rects = tabRects();
    if (!rects[activeIndex]) return;
    const base = el.getBoundingClientRect().left;
    setLens({ x: rects[activeIndex].left - base, w: rects[activeIndex].width });
  }

  function onPointerUp(e: React.PointerEvent) {
    if (!drag) return;
    const el = nav.current;
    if (!el) return;
    const rects = tabRects();
    const i = indexAt(e.clientX, rects);
    setDrag(false);
    setUnder(-1);
    if (i < 0) {
      settle();
      return;
    }

    // Snap to the tab under the finger, not back to the active one.
    // Resetting to the active tab here was the jitter: the lens animated back,
    // then the route landed and the effect moved it forward again - a visible
    // back-and-forth.
    const base = el.getBoundingClientRect().left;
    setLens({ x: rects[i].left - base, w: rects[i].width });

    if (i !== activeIndex) router.push(TABS[i].href);
  }

  return (
    // Full width (12px in from each edge) with taller tabs. Capping the bar at
    // 360px made it a small pill lost in the middle of the screen; the way to
    // stop a tab looking short is to make it taller, not to squeeze the bar.
    <nav
      ref={nav}
      id="tab-bar"
      aria-label="Main"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        setDrag(false);
        setUnder(-1);
        settle();
      }}
      className="chrome-glass fixed bottom-3 left-1/2 z-20 flex w-[calc(100%-24px)] -translate-x-1/2 touch-none select-none rounded-[28px] border px-1.5 pt-1 shadow-lift md:hidden"
      style={{ paddingBottom: "calc(4px + env(safe-area-inset-bottom, 0px))" }}
    >
      {lens && (
        <span
          aria-hidden="true"
          className={cn(
            // Concentric radius: the bar is 28px with the lens inset 6px
            // (px-1.5), so the lens corner is 28 - 6 = 22px. A 28px lens
            // inside a 28px bar sat slightly inside the bar's corner.
            "tab-lens pointer-events-none absolute -bottom-1 -top-1 rounded-[22px]",
            drag
              ? "transition-none"
              : "transition-[left,width,transform] duration-200 ease-out",
          )}
          style={{
            left: lens.x,
            width: lens.w,
            // The press swell: the glass grows under the finger, like a drop
            // landing, and settles when it is let go.
            transform: drag ? "scale(1.1)" : "scale(1)",
          }}
        />
      )}

      {TABS.map(({ href, label, Icon }, i) => {
        const active = i === activeIndex;
        const lit = under === i;
        return (
          <Link
            key={href}
            href={href}
            data-tab
            aria-current={active ? "page" : undefined}
            onClick={(e) => {
              // A drag that ended on a different tab has already pushed a route;
              // the click the browser fires afterwards must not undo it.
              if (moved.current) e.preventDefault();
            }}
            className={cn(
              "relative z-10 flex min-h-[60px] flex-1 flex-col items-center justify-center gap-[3px] rounded-full px-0.5 py-1.5 text-[0.7rem] font-semibold leading-none transition-colors hover:no-underline",
              active || lit ? "text-foreground" : "text-muted-foreground",
            )}
          >
            <Icon
              className={cn(
                "h-[22px] w-[22px] transition-transform duration-150",
                lit && "scale-110",
              )}
              aria-hidden="true"
            />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
