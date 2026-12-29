import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import {
  getMonthOrders,
  getMembers,
  getMonthsSummary,
  nameMap,
  currentMonthLabel,
} from "@/lib/data";
import { perPerson, grandTotal } from "@/lib/aggregate";
import { money, prettyMonth, prettyDate } from "@/lib/format";
import MonthPicker from "@/components/MonthPicker";
import DensityToggle from "@/components/DensityToggle";
import { Button } from "@/components/ui/button";
import { portionLabel, portionVariant } from "@/lib/portion";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type SearchParams = { month?: string };

export const metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: { searchParams?: SearchParams }) {
  const user = await getSessionUser();
  const month = typeof searchParams?.month === "string" ? searchParams.month : currentMonthLabel();

  const [orders, members, summary] = await Promise.all([
    getMonthOrders(month),
    getMembers(),
    getMonthsSummary(6),
  ]);
  const names = nameMap(members);

  const dues = perPerson(orders);
  const total = grandTotal(orders);
  const mine = user ? dues[user.id] ?? 0 : 0;
  const recent = orders.slice(0, 6);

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

      {/* One number, not three.
          "My dues" is the number you open the app for; the other two are
          context. Three equal tiles said they mattered the same amount, which
          made the eye do the work of deciding what to read. */}
      <Card className="mb-3.5 px-5 py-[18px]">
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

      <div className="lg:mt-7 lg:grid lg:grid-cols-2 lg:gap-x-5">
        <section>
          <h2 className="lg:mt-0">Everyone this month</h2>
          <Card className="overflow-hidden md:overflow-clip">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Member</TableHead>
                  <TableHead className="text-right">Dues</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>
                      {names[m.id]}
                      {m.id === user?.id ? " (you)" : ""}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {money(dues[m.id] ?? 0)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </section>

        <section>
          <h2>Month by month</h2>
          <Card className="overflow-hidden md:overflow-clip">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Month</TableHead>
                  <TableHead className="text-right">Orders</TableHead>
                  <TableHead className="text-right">Group total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.map((s) => (
                  <TableRow key={s.month}>
                    <TableCell>
                      <Link href={`/?month=${s.month}`} className="inline-block py-1">
                        {prettyMonth(s.month)}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{s.orders}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {money(s.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </section>
      </div>

      <h2>Recent orders</h2>
      {recent.length === 0 ? (
        <Card className="px-5 py-[18px]">
          <p className="m-0 text-sm text-muted-foreground">
            No orders in this month. <Link href="/orders/new" className="underline">Log a tiffin.</Link>
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden md:overflow-clip">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Mess</TableHead>
                <TableHead>Portion</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((o) => (
                <TableRow key={o.id}>
                  <TableCell>{prettyDate(o.order_date)}</TableCell>
                  <TableCell>{o.messes?.name ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={portionVariant(o.tiffin_type)}>
                      {portionLabel(o)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {money(o.unit_price)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Display preferences live here rather than in the header: on a phone the
          header was logo + three buttons + Sign out, and this is a setting, not
          something you touch daily. */}
      <div className="mt-7 flex items-center gap-3 border-t pt-4 text-sm text-muted-foreground">
        <span>Table density</span>
        <DensityToggle />
      </div>
    </>
  );
}
