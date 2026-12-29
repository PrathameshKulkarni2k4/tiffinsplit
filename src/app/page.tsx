import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getMonthOrders, currentMonthLabel } from "@/lib/data";
import { perPerson, grandTotal } from "@/lib/aggregate";
import { money, prettyMonth } from "@/lib/format";
import MonthPicker from "@/components/MonthPicker";
import DensityToggle from "@/components/DensityToggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type SearchParams = { month?: string };

export const metadata = { title: "Dashboard" };

/**
 * The landing screen answers one question: what do I owe this month?
 *
 * It used to show four destinations at once - the dues, the bills table, a
 * month-by-month table and recent orders - which meant the first screen of the
 * app repeated three screens that already existed one tab away. A first-time
 * visitor had to work out what to read.
 *
 * Now: one number, one action, and links to the screens that hold the rest.
 */
const LINKS = [
  { href: "/bills", label: "Everyone's dues", hint: "What each person owes" },
  { href: "/orders", label: "Orders", hint: "Every tiffin logged" },
  { href: "/vendors", label: "Messes owed", hint: "Totals per mess" },
  { href: "/months", label: "Month by month", hint: "This month against the last" },
];

export default async function DashboardPage({ searchParams }: { searchParams?: SearchParams }) {
  const user = await getSessionUser();
  const month = typeof searchParams?.month === "string" ? searchParams.month : currentMonthLabel();

  const orders = await getMonthOrders(month);
  const dues = perPerson(orders);
  const total = grandTotal(orders);
  const mine = user ? dues[user.id] ?? 0 : 0;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1>Dashboard</h1>
          <p className="text-muted-foreground">{prettyMonth(month)}</p>
        </div>
        <div className="flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          <MonthPicker month={month} />
          <Button asChild>
            <Link href="/today">Log a tiffin</Link>
          </Button>
        </div>
      </div>

      <Card className="px-5 py-[18px]">
        <div className="text-[0.72rem] font-semibold uppercase tracking-[0.07em] text-muted-foreground">
          My dues this month
        </div>
        <div className="fig mt-2 text-[2.25rem] font-semibold leading-none tracking-tight">
          {money(mine)}
        </div>
        <div className="mt-2.5 text-sm text-muted-foreground">
          Group total <span className="fig font-medium text-foreground">{money(total)}</span>
          {" · "}
          {orders.length} {orders.length === 1 ? "order" : "orders"} logged
        </div>
      </Card>

      <nav aria-label="Go to" className="mt-4 grid grid-cols-2 gap-2.5">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={`${l.href}?month=${month}`}
            className="rounded-2xl border bg-card px-4 py-3 text-foreground no-underline shadow-card transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
          >
            <span className="block font-semibold">{l.label}</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">{l.hint}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-7 flex items-center gap-3 border-t pt-4 text-sm text-muted-foreground">
        <span>Table density</span>
        <DensityToggle />
      </div>
    </>
  );
}
