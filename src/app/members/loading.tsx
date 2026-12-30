import { PageHeaderSkeleton, TableSkeleton, CardListSkeleton } from "@/components/ui/skeleton";

// Table on desktop, cards on a phone - the same split the real page makes.
export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton control={false} />
      <div className="hidden md:block">
        <TableSkeleton rows={6} cols={4} />
      </div>
      <div className="md:hidden">
        <CardListSkeleton rows={4} />
      </div>
    </>
  );
}
