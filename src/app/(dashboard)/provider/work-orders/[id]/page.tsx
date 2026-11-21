import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkOrderDetailView } from "@/components/provider/work-order-detail-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Work Order Execution",
};

async function WorkOrderDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <WorkOrderDetailView workOrderId={id} />;
}

export default function ProviderWorkOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <WorkOrderDetailLoader params={params} />
    </Suspense>
  );
}
