"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";

import Sheet from "@/components/ui/sheet";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { money, prettyDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * The body of the mess page's day-by-day table.
 *
 * One row per day, and tapping the date opens who ate it. The rows arrive as
 * plain data computed by the server page - nothing here fetches or adds up
 * money, so the figures on screen are the same figures the page has always
 * shown.
 *
 * Who ate used to expand inline, under the day's row. On a day with three
 * orders that panel was taller than the table around it and pushed the rest of
 * the month off the screen, and it shouted "ORDER 1 OF 3" in uppercase while
 * printing the same rupee figure twice. So the detail is now a sheet from the
 * bottom: the table keeps its shape, and the day reads as sentences - the
 * portion leads, the people follow, the money sits on the right, once.
 */
export type MessDayPerson = {
  name: string;
  share: number;
};

export type MessDayOrder = {
  /** "full" | "half" | "1 full + 1 half" — already worded by lib/portion. */
  portion: string;
  /** Badge tint that matches the rest of the app. Tints the lead word only. */
  variant: "warn" | "secondary";
  amount: number;
  people: MessDayPerson[];
};

export type MessDayRow = {
  /** YYYY-MM-DD. */
  date: string;
  fulls: number;
  halves: number;
  amount: number;
  orders: MessDayOrder[];
};

/** "half" -> "Half", "full" -> "Full", "1 full + 1 half" stays as it is. */
function leadWord(portion: string): string {
  return portion.charAt(0).toUpperCase() + portion.slice(1);
}

/**
 * What the money column says for one order.
 *
 * A share is what one person pays, so that is what is printed: a half eaten by
 * one person is "₹70.00", a full shared by two is "₹50.00 each". When the
 * shares are not equal (an edited split) there is no single per-head figure, so
 * the group shows the sum it actually adds up to instead of pretending.
 */
function orderMoney(order: MessDayOrder): string {
  const n = order.people.length;
  if (n === 0) return money(order.amount);

  const first = order.people[0].share;
  const even = order.people.every((p) => Math.abs(p.share - first) < 0.005);
  if (even) return n > 1 ? `${money(first)} each` : money(first);

  const total = order.people.reduce((sum, p) => sum + p.share, 0);
  return `${money(Math.round(total * 100) / 100)} total`;
}

/** How many different people ate on a day, across all of its orders. */
function ateCount(row: MessDayRow): number {
  const seen = new Set<string>();
  for (const order of row.orders) {
    for (const person of order.people) {
      // "—" is the placeholder for a share whose member row is missing; it is
      // not a person, so it does not get counted as one.
      if (person.name !== "—") seen.add(person.name);
    }
  }
  return seen.size;
}

export default function MessDayRows({
  rows,
  defaultOpenDate = null,
}: {
  rows: MessDayRow[];
  /** Harness only: render with a day's sheet already open, so it can be seen. */
  defaultOpenDate?: string | null;
}) {
  // One day at a time. The sheet covers the table, so a second day cannot be
  // opened while one is showing - the day you tapped is the day you are reading.
  const [openDate, setOpenDate] = React.useState<string | null>(defaultOpenDate);
  const triggers = React.useRef(new Map<string, HTMLButtonElement | null>());
  const lastOpen = React.useRef<string | null>(null);

  // Return focus to the date that opened the sheet, the way the month picker
  // returns focus to its trigger.
  React.useEffect(() => {
    if (openDate) {
      lastOpen.current = openDate;
      return;
    }
    const date = lastOpen.current;
    if (date) {
      lastOpen.current = null;
      triggers.current.get(date)?.focus();
    }
  }, [openDate]);

  const close = React.useCallback(() => setOpenDate(null), []);

  const openRow = openDate ? rows.find((r) => r.date === openDate) ?? null : null;
  const panelId = openRow ? `mess-day-${openRow.date}` : "";

  return (
    <>
      <TableBody>
        {rows.map((row) => {
          const isOpen = openDate === row.date;

          return (
            <TableRow key={row.date} className={cn(isOpen && "bg-muted/20")}>
              {/* The button fills the cell, so the target is the whole cell
                  rather than just the words in it - 44px tall on a phone. */}
              <TableCell className="p-0">
                <button
                  ref={(el) => {
                    triggers.current.set(row.date, el);
                  }}
                  type="button"
                  onClick={() => setOpenDate(row.date)}
                  aria-haspopup="dialog"
                  aria-expanded={isOpen}
                  aria-controls={isOpen ? panelId : undefined}
                  aria-label={`${prettyDate(row.date)} — who ate`}
                  className="flex min-h-[44px] w-full cursor-pointer items-center gap-1.5 px-3 py-2.5 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                      isOpen && "rotate-90",
                    )}
                    aria-hidden="true"
                  />
                  <span>{prettyDate(row.date)}</span>
                </button>
              </TableCell>
              <TableCell className="text-right tabular-nums">{row.fulls}</TableCell>
              <TableCell className="text-right tabular-nums">{row.halves}</TableCell>
              <TableCell className="text-right tabular-nums">{money(row.amount)}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>

      <Sheet
        open={openRow !== null}
        onClose={close}
        title={openRow ? prettyDate(openRow.date) : ""}
      >
        {openRow && (
          <div id={panelId} className="space-y-3">
            {/* The day in one line: how many people, and what it came to. */}
            <p className="text-sm text-muted-foreground">
              {ateCount(openRow)} ate · {money(openRow.amount)}
            </p>

            <ul className="space-y-2" aria-label="Who ate, by order">
              {openRow.orders.map((order, i) => {
                const n = order.people.length;
                const names = order.people.map((p) => p.name).join(", ");

                return (
                  <li
                    key={i}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-muted/30 px-3 py-2.5"
                  >
                    {/* One sentence per order: the portion leads, the people
                        follow, and the portion word is always written out -
                        the tint is a second signal, never the only one. */}
                    <p className="text-sm leading-snug text-foreground">
                      <span
                        className={cn(
                          "font-semibold",
                          order.variant === "warn" ? "text-warn" : "text-foreground",
                        )}
                      >
                        {leadWord(order.portion)}
                      </span>
                      {n > 1 && `, shared by ${n}`}
                      {n > 0 ? (
                        ` — ${names}`
                      ) : (
                        <span className="text-muted-foreground"> — nobody recorded</span>
                      )}
                    </p>
                    <span className="shrink-0 whitespace-nowrap text-sm font-medium tabular-nums">
                      {orderMoney(order)}
                    </span>
                  </li>
                );
              })}
              {openRow.orders.length === 0 && (
                <li className="rounded-2xl border border-border bg-muted/30 px-3 py-2.5 text-sm text-muted-foreground">
                  Nobody was recorded on this day.
                </li>
              )}
            </ul>
          </div>
        )}
      </Sheet>
    </>
  );
}
