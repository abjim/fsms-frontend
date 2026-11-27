import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminWorkOrdersView } from "@/components/admin/admin-work-orders-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Admin Work Orders",
};

export default function AdminWorkOrdersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <AdminWorkOrdersView />
    </Suspense>
  );
}
