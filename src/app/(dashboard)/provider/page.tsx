import type { Metadata } from "next";
import { Suspense } from "react";
import { ProviderWorkOrdersView } from "@/components/provider/provider-work-orders-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Technician Work Orders",
};

export default function ProviderDashboardPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <ProviderWorkOrdersView />
    </Suspense>
  );
}
