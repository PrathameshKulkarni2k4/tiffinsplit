import Link from "next/link";
import { getMonthsSummary } from "@/lib/data";
import { money, prettyMonth } from "@/lib/format";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import PageHeader from "@/components/PageHeader";

export const metadata = { title: "Month by month" };

/**
 * Moved off the Dashboard. It is the one thing that had nowhere else to live -
 * the dues, the orders and the mess totals all have their own screens - so it
 * gets its own, and the landing screen links to it.
 */
export default async function MonthsPage() {
  // Only months with orders - eight rows of zeros is not information.
  const summary = (await getMonthsSummary(12)).filter((m) => m.orders > 0);

  return (
    <>
      <PageHeader
        title="Month by month"
        subtitle="Orders and the group total for the last twelve months."
      />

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
    </>
  );
}
