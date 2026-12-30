import { PageHeaderSkeleton, Skeleton } from "@/components/ui/skeleton";

// Two setting rows in one card.
export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton control={false} />
      <div className="divide-y rounded-2xl border bg-card px-5 py-[18px]">
        {[0, 1].map((i) => (
          <div key={i} className="flex items-center justify-between gap-4 py-3">
            <div>
              <Skeleton className="h-[17px] w-[120px]" />
              <Skeleton className="mt-2 h-[14px] w-[160px]" />
            </div>
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        ))}
      </div>
    </>
  );
}
