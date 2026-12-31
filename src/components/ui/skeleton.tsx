import { cn } from "@/lib/utils";

/**
 * Loading placeholders.
 *
 * One generic skeleton used to serve every route, so the real content landed in
 * a different shape than the placeholder and the page visibly jumped. These are
 * composed per screen instead, at the sizes that screen actually uses, so the
 * swap is quiet.
 *
 * Pulse is an opacity loop, which is the one case where a constant rate is
 * right - it has to read as "still working" rather than as an entrance.
 */
export function Skeleton({ className }: { className?: string }) {
  // aria-hidden: a skeleton is not content - a screen reader should skip it
  // rather than announce empty boxes.
  //
  // The shimmer is a light band sweeping across the block (see .skeleton in
  // globals.css) instead of an opacity pulse - it reads as "loading" rather
  // than as "flickering".
  return <div aria-hidden="true" className={cn("skeleton rounded-xl", className)} />;
}

/**
 * Title, subtitle, and the controls on the right - the shape every page opens
 * with. `controls` is how many: the dashboard and Orders have two (the month
 * picker and a button), the rest have one, some have none.
 */
export function PageHeaderSkeleton({ controls = 1 }: { controls?: number }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <Skeleton className="h-[38px] w-[180px]" />
        <Skeleton className="mt-2 h-[16px] w-[220px]" />
      </div>
      {controls > 0 && (
        <div className="flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          {Array.from({ length: controls }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-full sm:h-10 sm:w-[160px]" />
          ))}
        </div>
      )}
    </div>
  );
}

/** A stack of cards, each with a name on the left and an amount on the right. */
// Widths vary row to row - a list where every block is the same width reads as
// a printed pattern, not as content that is on its way.
const NAME_W = ["w-[140px]", "w-[120px]", "w-[150px]", "w-[130px]", "w-[110px]", "w-[145px]"];
const SUB_W = ["w-[190px]", "w-[160px]", "w-[200px]", "w-[170px]", "w-[150px]", "w-[185px]"];

export function CardListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-[18px]">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rounded-2xl border bg-card px-5 py-[18px]">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className={cn("h-[18px]", NAME_W[i % NAME_W.length])} />
            <Skeleton className="h-[18px] w-[76px]" />
          </div>
          <Skeleton className={cn("mt-3 h-[14px]", SUB_W[i % SUB_W.length])} />
        </div>
      ))}
    </div>
  );
}

/** A table with a header band and body rows. */
export function TableSkeleton({ rows = 7, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex gap-4 border-b px-4 py-3">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-[11px] flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 border-b px-4 py-3.5 last:border-0">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={cn("h-[15px] flex-1", c === cols - 1 && "max-w-[80px]")} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** A single wide block - the Today form, or a month of orders in one card. */
export function BlockSkeleton() {
  return <Skeleton className="mb-4 h-[180px] w-full rounded-2xl" />;
}
