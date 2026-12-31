import { PageHeaderSkeleton, TableSkeleton, CardListSkeleton, Skeleton } from "@/components/ui/skeleton";

// Two sections - Pending approval, then Active members - and each is a table
// on desktop, cards on a phone, the same split the real page makes.
export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton controls={0} />

      <Skeleton className="mt-7 mb-2.5 h-[22px] w-[200px]" />
      <div className="hidden md:block">
        <TableSkeleton rows={3} cols={4} />
      </div>
      <div className="md:hidden">
        <CardListSkeleton rows={3} />
      </div>

      <Skeleton className="mt-7 mb-2.5 h-[22px] w-[190px]" />
      <div className="hidden md:block">
        <TableSkeleton rows={5} cols={4} />
      </div>
      <div className="md:hidden">
        <CardListSkeleton rows={5} />
      </div>
    </>
  );
}
