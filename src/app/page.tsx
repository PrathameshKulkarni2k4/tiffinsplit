import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getMonthOrders } from "@/lib/data";
import { resolveMonthFromRequest } from "@/lib/month-server";
import { perPerson, grandTotal } from "@/lib/aggregate";
import { money, prettyMonth } from "@/lib/format";
import MonthPicker from "@/components/MonthPicker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import PageHeader from "@/components/PageHeader";

type SearchParams = { month?: string };

export const metadata = { title: "Dashboard" };

/**
 * The landing screen answers one question: what do I owe this month?
 *
 * It used to show four destinations at once. Then one number plus four link
 * cards - but those cards repeated what the tab bar and the menu already
 * carry. Now it is the number, the month picker, and the Log a tiffin button.
 */

export default async function DashboardPage({ searchParams }: { searchParams?: SearchParams }) {
  const user = await getSessionUser();
  const month = resolveMonthFromRequest(
    typeof searchParams?.month === "string" ? searchParams.month : undefined,
  );

  const orders = await getMonthOrders(month);
  const dues = perPerson(orders);
  const total = grandTotal(orders);
  const mine = user ? dues[user.id] ?? 0 : 0;

  return (
    <>
      <PageHeader title="Dashboard" subtitle={prettyMonth(month)}>
        <MonthPicker month={month} />
        <Button asChild>
          <Link href="/today">Log a tiffin</Link>
        </Button>
      </PageHeader>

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


    </>
  );
}
