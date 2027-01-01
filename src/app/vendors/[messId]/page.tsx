import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ReceiptText } from "lucide-react";
import { getMonthOrders, getMesses, getMembers, nameMap } from "@/lib/data";
import { resolveMonthFromRequest } from "@/lib/month-server";
import { tiffinCounts } from "@/lib/aggregate";
import { portionLabel, portionVariant } from "@/lib/portion";
import { money, prettyMonth } from "@/lib/format";
import MonthPicker from "@/components/MonthPicker";
import MessDayRows, { type MessDayOrder, type MessDayRow } from "@/components/MessDayRows";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import PageHeader from "@/components/PageHeader";

type SearchParams = { month?: string };

export const metadata = { title: "Mess tiffins" };

export default async function MessTiffinsPage({
  params,
  searchParams,
}: {
  params: { messId: string };
  searchParams?: SearchParams;
}) {
  const month = resolveMonthFromRequest(
    typeof searchParams?.month === "string" ? searchParams.month : undefined,
  );
  const [orders, messes, members] = await Promise.all([
    getMonthOrders(month),
    getMesses(false),
    getMembers(),
  ]);
  const names = nameMap(members);

  const mess = messes.find((m) => m.id === params.messId);
  if (!mess) notFound();

  // One row per day we ate from this mess. Days with nothing are left out on
  // purpose - the question this page answers is "when did we eat, and how
  // much", not "what did the whole month look like".
  //
  // Each day also carries its orders, so tapping the day can say who ate it.
  // An order is kept whole rather than flattened into one people list: two
  // orders on the same day are two separate splits, and merging them would
  // make one person's two shares read as a single amount.
  const byDay = new Map<
    string,
    { fulls: number; halves: number; amount: number; orders: MessDayOrder[] }
  >();
  for (const o of orders) {
    if (o.mess_id !== params.messId) continue;
    const c = tiffinCounts(o);
    const day = byDay.get(o.order_date) ?? { fulls: 0, halves: 0, amount: 0, orders: [] };
    day.fulls += c.fulls;
    day.halves += c.halves;
    day.amount = Math.round((day.amount + Number(o.unit_price)) * 100) / 100;
    day.orders.push({
      portion: portionLabel(o),
      variant: portionVariant(o.tiffin_type),
      amount: Number(o.unit_price),
      people: (o.order_shares ?? [])
        .map((s) => ({ name: names[s.user_id] ?? "—", share: Number(s.share_amount) }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    });
    byDay.set(o.order_date, day);
  }

  const days = [...byDay.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const rows: MessDayRow[] = days.map(([date, d]) => ({ date, ...d }));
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

      <PageHeader
        title={mess.name}
        subtitle={`${prettyMonth(month)} · tiffins ordered, day by day`}
      >
        <MonthPicker month={month} />
      </PageHeader>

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
            <MessDayRows rows={rows} />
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
