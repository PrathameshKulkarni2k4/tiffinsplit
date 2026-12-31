import { PageHeaderSkeleton, TableSkeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <PageHeaderSkeleton controls={0} />
      <TableSkeleton rows={6} cols={3} />
    </>
  );
}
