import type { OrderWithDetails } from "@/lib/types";
import {
  personMonthlyTotals,
  messMonthlyTotals,
  type OrderWithShares,
} from "@/lib/billing";

/** Normalise joined orders into the shape the billing engine expects. */
export function toShares(orders: OrderWithDetails[]): OrderWithShares[] {
  return orders.map((o) => ({
    id: o.id,
    mess_id: o.mess_id,
    unit_price: Number(o.unit_price),
    order_date: o.order_date,
    shares: (o.order_shares ?? []).map((s) => ({
      user_id: s.user_id,
      share_amount: Number(s.share_amount),
    })),
  }));
}

export function perPerson(orders: OrderWithDetails[]): Record<string, number> {
  return personMonthlyTotals(toShares(orders));
}

export function perMess(orders: OrderWithDetails[]): Record<string, number> {
  return messMonthlyTotals(toShares(orders));
}

/** Grand total for the month (sum of every order's price). */
export function grandTotal(orders: OrderWithDetails[]): number {
  return Math.round(orders.reduce((a, o) => a + Number(o.unit_price), 0) * 100) / 100;
}

/**
 * How many tiffins an order actually is.
 *
 * An ordinary order is one tiffin. A mixed order is a basket, and its counts
 * live in full_qty / half_qty. Counting rows instead would say 15 Oct was one
 * tiffin when it was a full and a half - which is the whole reason the mess
 * page exists.
 */
export function tiffinCounts(
  o: Pick<OrderWithDetails, "tiffin_type" | "full_qty" | "half_qty">,
): { fulls: number; halves: number } {
  if (o.tiffin_type === "mixed") {
    return { fulls: o.full_qty ?? 0, halves: o.half_qty ?? 0 };
  }
  return {
    fulls: o.tiffin_type === "full" ? 1 : 0,
    halves: o.tiffin_type === "half" ? 1 : 0,
  };
}
