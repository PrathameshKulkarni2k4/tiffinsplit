import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ReceiptText } from "lucide-react";
import { getMonthOrders, getMesses, currentMonthLabel } from "@/lib/data";
import { tiffinCounts } from "@/lib/aggregate";
import { money, prettyDate, prettyMonth } from "@/lib/format";
import MonthPicker from "@/components/MonthPicker";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type SearchParams = { month?: string };

export const metadata = { title: "Mess tiffins" };

export default async function MessTiffinsPage({
  params,
  searchParams,
}: {
  params: { messId: string };
  searchParams?: SearchParams;
}) {
  const month = typeof searchParams?.month === "string" ? searchParams.month : currentMonthLabel();
  const [orders, messes] = await Promise.all([getMonthOrders(month), getMesses(false)]);

  const mess = messes.find((m) => m.id === params.messId);
  if (!mess) notFound();

  // One row per day we ate from this mess. Days with nothing are left out on
  // purpose - the question this page answers is "when did we eat, and how
  // much", not "what did the whole month look like".
  const byDay = new Map<string, { fulls: number; halves: number; amount: number }>();
  for (const o of orders) {
    if (o.mess_id !== params.messId) continue;
    const c = tiffinCounts(o);
    const day = byDay.get(o.order_date) ?? { fulls: 0, halves: 0, amount: 0 };
    day.fulls += c.fulls;
    day.halves += c.halves;
    day.amount = Math.round((day.amount + Number(o.unit_price)) * 100) / 100;
    byDay.set(o.order_date, day);
  }

  const days = [...byDay.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const totalFulls = days.reduce((s, [, d]) => s + d.fulls, 0);
  const totalHalves = days.reduce((s, [, d]) => s + d.halves, 0);
  const totalAmount = days.reduce((s, [, d]) => s + d.amount, 0);

  return (
    <>
      <Link
        href={`/vendors?month=${month}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
      >
        <ChevronLeft className="size-4" />
        Messes owed
      </Link>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1>{mess.name}</h1>
          <p className="text-muted-foreground">
            {prettyMonth(month)} · tiffins ordered, day by day
          </p>
        </div>
        <MonthPicker month={month} />
      </div>

      {days.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title={`No tiffins from ${mess.name} in ${prettyMonth(month)}`}
          body="Days you order from this mess will show up here, with the count for each day."
          action={
            <Link href="/today" className="underline">
              Log a tiffin
            </Link>
          }
        />
      ) : (
        <Card className="overflow-hidden md:overflow-clip">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Day</TableHead>
                <TableHead className="text-right">Full</TableHead>
                <TableHead className="text-right">Half</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {days.map(([date, d]) => (
                <TableRow key={date}>
                  <TableCell>{prettyDate(date)}</TableCell>
                  <TableCell className="text-right tabular-nums">{d.fulls}</TableCell>
                  <TableCell className="text-right tabular-nums">{d.halves}</TableCell>
                  <TableCell className="text-right tabular-nums">{money(d.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableHead>Total</TableHead>
                <TableHead className="text-right tabular-nums">{totalFulls}</TableHead>
                <TableHead className="text-right tabular-nums">{totalHalves}</TableHead>
                <TableHead className="text-right font-semibold tabular-nums">
                  {money(totalAmount)}
                </TableHead>
              </TableRow>
            </TableFooter>
          </Table>
        </Card>
      )}
    </>
  );
}
