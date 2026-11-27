import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminAuditLogsView } from "@/components/admin/admin-audit-logs-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Audit Logs & Reports",
};

export default function AdminReportsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <AdminAuditLogsView />
    </Suspense>
  );
}
