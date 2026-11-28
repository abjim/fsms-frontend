"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  Printer,
  Receipt,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Payment } from "@/types/api";

interface PaymentStatusViewProps {
  outcome: "success" | "cancel" | "fail";
}

export function PaymentStatusView({ outcome }: PaymentStatusViewProps) {
  const searchParams = useSearchParams();
  const tranId =
    searchParams.get("tran_id") ||
    searchParams.get("transactionId") ||
    searchParams.get("paymentId") ||
    "";

  const paymentQuery = useQuery({
    queryKey: ["payment-verification", tranId],
    queryFn: () => apiFetch<Payment>(`/payments/${encodeURIComponent(tranId)}`),
    enabled: Boolean(tranId),
  });

  const payment = paymentQuery.data?.data;

  const isVerifiedSuccess =
    outcome === "success" && (!tranId || payment?.status === "COMPLETED");

  const config =
    outcome === "success"
      ? {
          icon: CheckCircle2,
          iconBg: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
          title:
            payment && payment.status !== "COMPLETED"
              ? "Verifying Transaction Status"
              : "Payment Confirmed",
          subtitle:
            payment && payment.status !== "COMPLETED"
              ? "Your transaction has not reached COMPLETED state in the ledger yet."
              : "Your SSLCommerz payment has been verified and the invoice is marked PAID.",
        }
      : outcome === "cancel"
        ? {
            icon: Ban,
            iconBg: "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]",
            title: "Payment Cancelled",
            subtitle:
              "You exited the SSLCommerz checkout window before completing payment. Your invoice remains open.",
          }
        : {
            icon: AlertTriangle,
            iconBg: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
            title: "Payment Failed",
            subtitle:
              "The gateway could not complete this transaction. You can retry payment from your invoices page.",
          };

  const Icon = config.icon;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] px-4 py-12">
      <Card className="w-full max-w-lg">
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <span
              className={`flex h-14 w-14 items-center justify-center rounded-full border ${config.iconBg}`}
            >
              <Icon className="h-7 w-7" />
            </span>
            <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
              {config.title}
            </h1>
            <p className="text-sm text-[#525E70] max-w-md">{config.subtitle}</p>
          </div>

          {tranId ? (
            paymentQuery.isLoading ? (
              <Skeleton className="h-36 w-full rounded-xl" />
            ) : payment ? (
              <div className="space-y-3 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] p-4 text-sm tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#64748B]">Status</span>
                  <StatusBadge status={payment.status} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#64748B]">Transaction ID</span>
                  <span className="font-mono text-xs font-semibold text-[#0F172A]">
                    {payment.transactionId}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#64748B]">Invoice</span>
                  <span className="font-mono text-xs text-[#0F172A]">
                    {payment.invoice?.invoiceNumber || payment.invoiceId}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#64748B]">Amount</span>
                  <span className="font-mono font-semibold text-[#0F172A]">
                    {formatCurrency(payment.amount, payment.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#64748B]">Timestamp</span>
                  <span className="text-xs text-[#475569]">
                    {formatDateTime(payment.createdAt)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] p-4 text-xs text-[#525E70]">
                Transaction reference:{" "}
                <span className="font-mono font-semibold text-[#0F172A]">
                  {tranId}
                </span>
              </div>
            )
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 no-print">
            {isVerifiedSuccess && payment ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" />
                Print Receipt
              </Button>
            ) : null}
            <Button asChild variant="outline">
              <Link href="/dashboard/payments">
                <Receipt className="h-4 w-4" />
                Payment History
              </Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/invoices">
                <ArrowLeft className="h-4 w-4" />
                Back to Invoices
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
