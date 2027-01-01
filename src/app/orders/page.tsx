import Link from "next/link";
import { ReceiptText, Search, SearchX } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getMonthOrders, getMembers, nameMap } from "@/lib/data";
import { resolveMonthFromRequest } from "@/lib/month-server";
import { money, prettyDate, prettyMonth } from "@/lib/format";
import MonthPicker from "@/components/MonthPicker";
import ConfirmButton from "@/components/ConfirmButton";
import { deleteOrder } from "./actions";
import { portionLabel, portionVariant } from "@/lib/portion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import PageHeader from "@/components/PageHeader";

// Names this page in the browser tab. The layout's template appends the app
// name, so the tab reads "Orders · TiffinSplit".
export const metadata = { title: "Orders" };

type SearchParams = { month?: string; q?: string; sort?: string; dir?: string };

// Quiet by default. As a bordered pill this repeated down every row was the
// loudest thing on the page - the delete is a rare action, not the row's job.
const DELETE_CLASS =
  "border-transparent text-destructive hover:bg-destructive/10 hover:text-destructive";

function Portion({ order }: { order: { tiffin_type: string; full_qty: number | null; half_qty: number | null } }) {
  return <Badge variant={portionVariant(order.tiffin_type)}>{portionLabel(order)}</Badge>;
}

export default async function OrdersPage({ searchParams }: { searchParams?: SearchParams }) {
  const month = resolveMonthFromRequest(
    typeof searchParams?.month === "string" ? searchParams.month : undefined,
  );

  const user = await getSessionUser();
  const [orders, members] = await Promise.all([getMonthOrders(month), getMembers()]);
  const names = nameMap(members);
  const me = members.find((m) => m.id === user?.id);
  const isAdmin = me?.role === "admin";

  const canDelete = (createdBy: string) => createdBy === user?.id || isAdmin;

  const q = typeof searchParams?.q === "string" ? searchParams.q.trim() : "";

  // Filtered in memory. The month is already loaded and a group logs tens of
  // orders a month, not thousands - a query would be more machinery for less
  // speed. Matches a mess, a portion, or anyone who shares in the order.
  const needle = q.toLowerCase();
  const filtered = needle
    ? orders.filter((o) =>
        [
          o.messes?.name,
          o.tiffin_type,
          ...(o.order_shares ?? []).map((s) => names[s.user_id]),
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(needle)),
      )
    : orders;

  // Sort. Date-desc is the default and stays the default - the rule is that a
  // sortable table must always be sorted by something, never left unordered.
  const sort =
    searchParams?.sort === "mess" || searchParams?.sort === "price"
      ? searchParams.sort
      : "date";
  const dir = searchParams?.dir === "asc" ? "asc" : "desc";

  const sorted = [...filtered].sort((a, b) => {
    const d =
      sort === "price"
        ? a.unit_price - b.unit_price
        : sort === "mess"
          ? (a.messes?.name ?? "").localeCompare(b.messes?.name ?? "")
          : a.order_date.localeCompare(b.order_date);
    return dir === "asc" ? d : -d;
  });

  // The header link for a column: flips the direction if it is already sorted
  // by that column, and keeps the month and the search term.
  function sortHref(col: string) {
    const next = sort === col && dir === "asc" ? "desc" : "asc";
    const p = new URLSearchParams();
    p.set("month", month);
    if (q) p.set("q", q);
    p.set("sort", col);
    p.set("dir", next);
    return `/orders?${p.toString()}`;
  }

  function SortHead({ col, label, className }: { col: string; label: string; className?: string }) {
    const active = sort === col;
    return (
      <TableHead className={className}>
        <Link
          href={sortHref(col)}
          aria-label={`Sort by ${label}`}
          className="inline-flex items-center gap-1 hover:no-underline"
        >
          {label}
          <span aria-hidden="true">{active ? (dir === "asc" ? "↑" : "↓") : "↕"}</span>
        </Link>
      </TableHead>
    );
  }

  return (
    <>
      <PageHeader title="Orders" subtitle="Every tiffin logged this month">
        <MonthPicker month={month} />
        <Button asChild>
          <Link href="/orders/new">+ Log a tiffin</Link>
        </Button>
      </PageHeader>

      {/* A plain GET form, so search works without JavaScript and the result is
          a URL you can send to someone. The month rides along as a hidden
          field, or searching would silently reset the month. */}
      <form method="get" className="mb-5">
        <input type="hidden" name="month" value={month} />
        {/* A permanent visible label, not a placeholder. A placeholder
            disappears the moment anyone types, which leaves the field
            unlabelled exactly when it matters - and it fails contrast far more
            often than a real label does. */}
        <label htmlFor="orders-search" className="mb-1.5 block text-sm font-semibold">
          Search
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-input bg-card px-3 shadow-card transition-colors focus-within:ring-2 focus-within:ring-ring sm:max-w-[320px]">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            id="orders-search"
            name="q"
            defaultValue={q}
            placeholder="A person or a mess"
            className="min-h-[44px] w-full flex-1 border-0 bg-transparent py-2 text-base text-foreground focus-visible:outline-none sm:min-h-0 md:text-sm"
          />
        </div>
      </form>

      {filtered.length === 0 ? (
        q ? (
          <EmptyState
            icon={SearchX}
            title={`Nothing matches “${q}”`}
            body="Try a person's name, or the name of a mess."
            action={
              <Button asChild variant="outline">
                <Link href={`/orders?month=${month}`}>Clear search</Link>
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={ReceiptText}
            title={`Nothing logged for ${prettyMonth(month)}`}
            body="Log a tiffin and everyone's share of it lands here."
            action={
              <Button asChild>
                <Link href="/orders/new">Log a tiffin</Link>
              </Button>
            }
          />
        )
      ) : (
        <>
          {/* Desktop: table */}
          <Card className="hidden overflow-hidden md:block md:overflow-clip">
            <Table>
              <TableHeader>
                <TableRow>
                  <SortHead col="date" label="Date" />
                  <SortHead col="mess" label="Mess" />
                  <TableHead>Portion</TableHead>
                  <SortHead col="price" label="Price" className="text-right" />
                  <TableHead>Split between</TableHead>
                  <TableHead>Logged by</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {sorted.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell>{prettyDate(o.order_date)}</TableCell>
                    <TableCell>{o.messes?.name ?? "—"}</TableCell>
                    <TableCell>
                      <Portion order={o} />
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {money(o.unit_price)}
                    </TableCell>
                    <TableCell>
                      {(o.order_shares ?? [])
                        .map((s) => `${names[s.user_id] ?? "—"} ${money(s.share_amount)}`)
                        .join(" · ")}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {names[o.created_by] ?? "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {canDelete(o.created_by) && (
                        <form action={deleteOrder}>
                          <input type="hidden" name="id" value={o.id} />
                          <ConfirmButton
                            variant="outline"
                            size="sm"
                            className={DELETE_CLASS}
                            confirmLabel="Tap again to delete"
                          >
                            Delete
                          </ConfirmButton>
                        </form>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Mobile: cards */}
          <div className="md:hidden">
            {sorted.map((o) => (
              <Card key={o.id} className="mb-[18px] px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">{prettyDate(o.order_date)}</span>
                  <Portion order={o} />
                  <span className="fig font-semibold">{money(o.unit_price)}</span>
                </div>
                <div className="mt-1.5 font-semibold">{o.messes?.name ?? "—"}</div>
                <div className="mt-0.5 text-sm text-muted-foreground">
                  {(o.order_shares ?? [])
                    .map((s) => `${names[s.user_id] ?? "—"} ${money(s.share_amount)}`)
                    .join(" · ")}
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-muted-foreground">
                    Logged by {names[o.created_by] ?? "—"}
                  </span>
                  {canDelete(o.created_by) && (
                    <form action={deleteOrder}>
                      <input type="hidden" name="id" value={o.id} />
                      <ConfirmButton
                        variant="outline"
                        size="sm"
                        className={DELETE_CLASS}
                        confirmLabel="Tap again"
                      >
                        Delete
                      </ConfirmButton>
                    </form>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </>
  );
}
