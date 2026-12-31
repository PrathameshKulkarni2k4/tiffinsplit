import { PageHeaderSkeleton, Skeleton } from "@/components/ui/skeleton";

// Matches the dashboard as it is now: the header, then the one "My dues" card.
// The old version still drew three stat tiles and two tables - the layout the
// dashboard had before it became one number.
export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton controls={2} />
      <div className="rounded-2xl border bg-card px-5 py-[18px]">
        <Skeleton className="h-[11px] w-[120px]" />
        <Skeleton className="mt-2.5 h-[36px] w-[180px]" />
        <Skeleton className="mt-3 h-[14px] w-[240px]" />
      </div>
    </>
  );
}
