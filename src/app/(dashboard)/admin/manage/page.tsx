import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminManageView } from "@/components/admin/admin-manage-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Manage Users & Categories",
};

export default function AdminManagePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <AdminManageView />
    </Suspense>
  );
}
