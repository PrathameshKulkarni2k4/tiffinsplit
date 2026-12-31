import { PageHeaderSkeleton, CardListSkeleton, Skeleton } from "@/components/ui/skeleton";

// The page: the note, the add-mess card (name, two price fields, the button),
// then one card per mess.
export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton controls={0} />

      <Skeleton className="mb-5 h-[16px] w-full max-w-[520px]" />

      <div className="mb-[18px] rounded-2xl border bg-card px-5 py-[18px]">
        <Skeleton className="h-[22px] w-[120px]" />
        <Skeleton className="mt-4 h-[44px] w-full rounded-xl" />
        <div className="mt-3.5 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5">
          <Skeleton className="h-[44px] rounded-xl" />
          <Skeleton className="h-[44px] rounded-xl" />
        </div>
        <Skeleton className="mt-4 h-[44px] w-[140px] rounded-full" />
      </div>

      <CardListSkeleton rows={3} />
    </>
  );
}
