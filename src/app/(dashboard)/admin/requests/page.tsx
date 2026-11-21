import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminRequestsView } from "@/components/admin/admin-requests-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Admin Service Requests",
};

export default function AdminRequestsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <AdminRequestsView />
    </Suspense>
  );
}
