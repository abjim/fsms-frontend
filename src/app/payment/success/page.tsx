import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentStatusView } from "@/components/payment/payment-status-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Payment Verified",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center p-6">
          <Skeleton className="h-80 w-full max-w-lg rounded-xl" />
        </div>
      }
    >
      <PaymentStatusView outcome="success" />
    </Suspense>
  );
}
