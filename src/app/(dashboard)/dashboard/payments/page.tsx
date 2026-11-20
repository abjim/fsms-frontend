import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerPaymentsView } from "@/components/customer/customer-payments-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Payment History",
};

export default function CustomerPaymentsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <CustomerPaymentsView />
    </Suspense>
  );
}
