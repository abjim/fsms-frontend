"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CreditCard, Eye, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Payment } from "@/types/api";

export function CustomerPaymentsView() {
  const { page, setParams } = useUrlFilters();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const paymentsQuery = useQuery({
    queryKey: ["customer-payments", page],
    queryFn: () =>
      apiFetch<Payment[]>(`/payments/my-history?page=${page}&limit=10`),
  });

  const receiptQuery = useQuery({
    queryKey: ["payment-detail", selectedId],
    queryFn: () => apiFetch<Payment>(`/payments/${selectedId}`),
    enabled: Boolean(selectedId),
  });

  const columns: DataTableColumn<Payment>[] = [
    {
      key: "transactionId",
      header: "Transaction ID",
      cell: (row) => (
        <span className="font-mono text-xs font-semibold text-[#0F172A]">
          {row.transactionId}
        </span>
      ),
    },
    {
      key: "invoice",
      header: "Invoice",
      cell: (row) => (
        <span className="font-mono text-xs text-[#475569]">
          {row.invoice?.invoiceNumber || row.invoiceId}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      cell: (row) => (
        <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
          {formatCurrency(row.amount, row.currency)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "date",
      header: "Timestamp",
      cell: (row) => (
        <span className="text-xs text-[#64748B]">
          {formatDateTime(row.createdAt)}
        </span>
      ),
    },
    {
      key: "action",
      header: "Receipt",
      className: "text-right",
      cell: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSelectedId(row.id)}
        >
          <Eye className="h-3.5 w-3.5" />
          Receipt
        </Button>
      ),
    },
  ];

  const receipt = receiptQuery.data?.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment History"
        description="Review verified SSLCommerz transactions and download digital payment receipts."
      />

      <DataTable
        columns={columns}
        data={paymentsQuery.data?.data ?? []}
        rowKey={(row) => row.id}
        isLoading={paymentsQuery.isLoading}
        meta={paymentsQuery.data?.meta}
        onPageChange={(nextPage) => setParams({ page: nextPage })}
        emptyTitle="No payment transactions yet"
        emptyDescription="Your SSLCommerz payment records will appear here once you settle an invoice."
      />

      <Dialog
        open={Boolean(selectedId)}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#15803D]" />
              <DialogTitle>Payment Receipt</DialogTitle>
            </div>
            <DialogDescription>
              Transaction record verified against SSLCommerz
            </DialogDescription>
          </DialogHeader>

          {receiptQuery.isLoading || !receipt ? (
            <p className="py-6 text-sm text-[#525E70]">Loading receipt...</p>
          ) : (
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between rounded-lg bg-[#F8F7F4] p-3.5">
                <div>
                  <p className="text-xs text-[#64748B]">Transaction ID</p>
                  <p className="font-mono text-xs font-semibold text-[#0F172A]">
                    {receipt.transactionId}
                  </p>
                </div>
                <StatusBadge status={receipt.status} />
              </div>

              <div className="space-y-2 rounded-lg border border-[#E4E2DC] p-4 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#525E70]">Invoice Number</span>
                  <span className="font-mono text-xs">
                    {receipt.invoice?.invoiceNumber || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525E70]">Gateway Provider</span>
                  <span>{receipt.provider}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525E70]">Date</span>
                  <span>{formatDateTime(receipt.createdAt)}</span>
                </div>
                <div className="flex justify-between border-t border-[#E4E2DC] pt-2 font-heading text-base font-bold text-[#0F172A]">
                  <span>Amount</span>
                  <span>{formatCurrency(receipt.amount, receipt.currency)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#525E70]">
                <ShieldCheck className="h-4 w-4 text-[#15803D]" />
                <span>Recorded in FSMS ledger</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
