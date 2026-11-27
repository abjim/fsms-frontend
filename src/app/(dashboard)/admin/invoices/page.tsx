import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminInvoicesView } from "@/components/admin/admin-invoices-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Admin Invoices",
};

export default function AdminInvoicesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <AdminInvoicesView />
    </Suspense>
  );
}
