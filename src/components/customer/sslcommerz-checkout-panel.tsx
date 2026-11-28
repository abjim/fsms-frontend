"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Loader2, RefreshCw, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency } from "@/lib/utils";
import { useCheckoutStore } from "@/store/checkout-store";
import type { Payment } from "@/types/api";

export function SslcommerzCheckoutPanel() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { activeSession, clearActiveSession } = useCheckoutStore();

  const pollQuery = useQuery({
    queryKey: ["checkout-poll", activeSession?.transactionId],
    queryFn: () =>
      apiFetch<Payment>(`/payments/${activeSession!.transactionId}`),
    enabled: Boolean(activeSession?.transactionId),
    refetchInterval: 2500,
  });

  const paymentStatus = pollQuery.data?.data?.status;

  useEffect(() => {
    if (!activeSession || !paymentStatus) return;

    if (paymentStatus === "COMPLETED") {
      const tranId = activeSession.transactionId;
      const invoiceId = activeSession.invoiceId;
      clearActiveSession();
      queryClient.invalidateQueries({ queryKey: ["customer-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["customer-payments"] });
      toast.success("Payment verified via SSLCommerz");
      router.push(
        `/payment/success?tran_id=${encodeURIComponent(tranId)}&invoiceId=${encodeURIComponent(invoiceId)}`,
      );
      return;
    }

    if (paymentStatus === "CANCELLED") {
      const tranId = activeSession.transactionId;
      clearActiveSession();
      router.push(`/payment/cancel?tran_id=${encodeURIComponent(tranId)}`);
      return;
    }

    if (paymentStatus === "FAILED") {
      const tranId = activeSession.transactionId;
      clearActiveSession();
      router.push(`/payment/fail?tran_id=${encodeURIComponent(tranId)}`);
    }
  }, [activeSession, paymentStatus, clearActiveSession, queryClient, router]);

  if (!activeSession) return null;

  return (
    <Card className="border-[#1D4ED8]/40 bg-[#EFF6FF]">
      <CardContent className="p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1E3A8A]">
            <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8]" />
            <span>Awaiting SSLCommerz Payment Confirmation</span>
          </div>
          <p className="text-xs text-[#1E40AF]">
            Invoice{" "}
            <span className="font-mono font-semibold">
              {activeSession.invoiceNumber}
            </span>{" "}
            ({formatCurrency(activeSession.amount)}) · Transaction{" "}
            <span className="font-mono">{activeSession.transactionId}</span>
          </p>
          <p className="flex items-center gap-1.5 text-[11px] text-[#3B82F6]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Complete checkout in the SSLCommerz window. This page detects
            settlement automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() =>
              window.open(
                activeSession.gatewayUrl,
                "_blank",
                "noopener,noreferrer",
              )
            }
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Checkout
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => pollQuery.refetch()}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Check Now
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Dismiss payment tracker"
            onClick={clearActiveSession}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
