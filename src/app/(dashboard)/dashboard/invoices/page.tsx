import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerInvoicesView } from "@/components/customer/customer-invoices-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "My Invoices",
};

export default function CustomerInvoicesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <CustomerInvoicesView />
    </Suspense>
  );
}
