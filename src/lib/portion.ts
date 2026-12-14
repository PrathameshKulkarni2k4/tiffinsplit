/**
 * How a portion reads on screen.
 *
 * A mixed order says what went into it. "mixed" alone is true and useless - the
 * question anyone asks about a basket is how many of each.
 *
 * This is shared rather than copied because three screens render the same
 * badge: the orders list, the bills screen and the dashboard's recent orders.
 * Three copies of this logic is exactly how one screen ends up saying
 * "1 full + 1 half" while another says "mixed" about the same order, which is
 * how it went the first time.
 */
export function portionLabel(order: {
  tiffin_type: string;
  full_qty?: number | null;
  half_qty?: number | null;
}): string {
  if (order.tiffin_type !== "mixed") return order.tiffin_type;
  const parts: string[] = [];
  if (order.full_qty) parts.push(`${order.full_qty} full`);
  if (order.half_qty) parts.push(`${order.half_qty} half`);
  return parts.join(" + ") || "mixed";
}

/** Badge tint. Half is the odd one out, so it gets the attention. */
export function portionVariant(t: string): "warn" | "secondary" {
  return t === "half" ? "warn" : "secondary";
}
