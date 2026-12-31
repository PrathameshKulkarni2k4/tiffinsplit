"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { money, prettyDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * The body of the mess page's day-by-day table.
 *
 * One row per day, and tapping a day opens who ate it. The rows arrive as
 * plain data computed by the server page - nothing here fetches or adds up
 * money, so the figures on screen are the same figures the page has always
 * shown.
 *
 * Two orders on one day is allowed by design, so a day's detail is a list of
 * orders, each with its own portion and the people who shared it. When there
 * is only one order the portion badge moves onto each person's line; with
 * more than one, each order gets its own heading so the two never read as one
 * group.
 */
export type MessDayPerson = {
  name: string;
  share: number;
};

export type MessDayOrder = {
  /** "full" | "half" | "1 full + 1 half" — already worded by lib/portion. */
  portion: string;
  /** Badge tint that matches the rest of the app. Paired with the word above. */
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

export default function MessDayRows({ rows }: { rows: MessDayRow[] }) {
  // Several days can be open at once: comparing two days is a normal thing to
  // want to do, and closing one to read another would be in the way.
  const [open, setOpen] = React.useState<ReadonlySet<string>>(() => new Set());

  function toggle(date: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  }

  return (
    <TableBody>
      {rows.map((row) => {
        const isOpen = open.has(row.date);
        const panelId = `mess-day-${row.date}`;
        const oneOrder = row.orders.length === 1;

        return (
          <React.Fragment key={row.date}>
            <TableRow className={cn(isOpen && "bg-muted/20")}>
              {/* The button fills the cell, so the target is the whole cell
                  rather than just the words in it - 44px tall on a phone. */}
              <TableCell className="p-0">
                <button
                  type="button"
                  onClick={() => toggle(row.date)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  aria-label={`${prettyDate(row.date)} — ${isOpen ? "hide" : "show"} who ate`}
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

            {isOpen && (
              <TableRow id={panelId} className="hover:bg-transparent">
                <TableCell colSpan={4} className="bg-muted/30 px-3 py-3">
                  <div className="space-y-3">
                    {row.orders.map((order, i) => (
                      <div key={i}>
                        {!oneOrder && (
                          <div className="mb-1 flex flex-wrap items-center gap-2 text-sm">
                            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-foreground/75">
                              Order {i + 1} of {row.orders.length}
                            </span>
                            <Badge variant={order.variant}>{order.portion}</Badge>
                            <span className="ml-auto tabular-nums">{money(order.amount)}</span>
                          </div>
                        )}
                        <ul className="space-y-1">
                          {order.people.map((person, j) => (
                            <li
                              key={`${person.name}-${j}`}
                              className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm"
                            >
                              <span className="font-medium">{person.name}</span>
                              {oneOrder && (
                                <Badge variant={order.variant}>{order.portion}</Badge>
                              )}
                              <span className="ml-auto tabular-nums text-muted-foreground">
                                {money(person.share)}
                              </span>
                            </li>
                          ))}
                          {order.people.length === 0 && (
                            <li className="text-sm text-muted-foreground">
                              Nobody was recorded on this order.
                            </li>
                          )}
                        </ul>
                      </div>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </React.Fragment>
        );
      })}
    </TableBody>
  );
}
