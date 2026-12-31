import { PageHeaderSkeleton, Skeleton } from "@/components/ui/skeleton";

// Matches the Today screen: the date field, then the mess card (select, the
// chip rows, the split toggle, the amounts), then the confirm button.
// The old version was two big empty blocks - it did not look like the screen
// it was loading.
export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton control={false} />

      {/* Date field */}
      <Skeleton className="mb-4 h-[52px] w-full rounded-2xl" />

      {/* Mess card */}
      <div className="rounded-2xl border bg-card px-5 py-[18px]">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-[44px] w-[180px] rounded-xl" />
          <Skeleton className="h-[16px] w-[70px]" />
        </div>

        <Skeleton className="mt-5 h-[13px] w-[150px]" />
        <div className="mt-3 flex flex-wrap gap-2">
          <Skeleton className="h-[44px] w-[120px] rounded-full" />
          <Skeleton className="h-[44px] w-[160px] rounded-full" />
          <Skeleton className="h-[44px] w-[90px] rounded-full" />
          <Skeleton className="h-[44px] w-[110px] rounded-full" />
          <Skeleton className="h-[44px] w-[130px] rounded-full" />
        </div>

        <Skeleton className="mt-6 h-[13px] w-[170px]" />
        <Skeleton className="mt-3 h-[48px] w-full rounded-xl" />

        <div className="mt-5 space-y-2.5">
          <div className="flex justify-between gap-3">
            <Skeleton className="h-[15px] w-[190px]" />
            <Skeleton className="h-[15px] w-[70px]" />
          </div>
          <div className="flex justify-between gap-3">
            <Skeleton className="h-[15px] w-[150px]" />
            <Skeleton className="h-[15px] w-[70px]" />
          </div>
        </div>

        <Skeleton className="mt-6 h-[13px] w-[160px]" />
        <div className="mt-3 flex flex-wrap gap-2">
          <Skeleton className="h-[44px] w-[110px] rounded-full" />
          <Skeleton className="h-[44px] w-[120px] rounded-full" />
          <Skeleton className="h-[44px] w-[140px] rounded-full" />
        </div>
      </div>

      <Skeleton className="mt-4 h-[48px] w-full rounded-xl" />
    </>
  );
}
