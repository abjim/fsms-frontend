"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CreditCard, ExternalLink, Eye, Printer, Receipt } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { StatusBadge } from "@/components/shared/status-badge";
import { SslcommerzCheckoutPanel } from "@/components/customer/sslcommerz-checkout-panel";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useCheckoutStore } from "@/store/checkout-store";
import type { Invoice, PaymentInitiateResult } from "@/types/api";

export function CustomerInvoicesView() {
  const { page, getParam, setParams, resetParams } = useUrlFilters();
  const searchTerm = getParam("searchTerm");
  const status = getParam("status", "ALL");
  const setActiveSession = useCheckoutStore((s) => s.setActiveSession);

  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(
    null,
  );
  const [initiatingInvoice, setInitiatingInvoice] = useState<Invoice | null>(
    null,
  );

  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", "10");
  if (searchTerm) queryParams.set("searchTerm", searchTerm);
  if (status !== "ALL") queryParams.set("status", status);

  const invoicesQuery = useQuery({
    queryKey: ["customer-invoices", queryParams.toString()],
    queryFn: () =>
      apiFetch<Invoice[]>(`/invoices?${queryParams.toString()}`),
  });

  const detailQuery = useQuery({
    queryKey: ["invoice-detail", selectedInvoiceId],
    queryFn: () => apiFetch<Invoice>(`/invoices/${selectedInvoiceId}`),
    enabled: Boolean(selectedInvoiceId),
  });

  const payMutation = useMutation({
    mutationFn: (invoice: Invoice) => {
      setInitiatingInvoice(invoice);
      return apiFetch<PaymentInitiateResult>("/payments/initiate", {
        method: "POST",
        body: { invoiceId: invoice.id },
      });
    },
    onSuccess: (res, invoice) => {
      setActiveSession({
        paymentId: res.data.paymentId,
        transactionId: res.data.transactionId,
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        amount: invoice.totalAmount,
        gatewayUrl: res.data.gatewayUrl,
      });
      toast.success("Opening SSLCommerz payment gateway...");
      if (res.data.gatewayUrl) {
        window.open(res.data.gatewayUrl, "_blank", "noopener,noreferrer");
      }
      setInitiatingInvoice(null);
    },
    onError: (err) => {
      setInitiatingInvoice(null);
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to initiate payment",
      );
    },
  });

  const columns: DataTableColumn<Invoice>[] = [
    {
      key: "invoiceNumber",
      header: "Invoice #",
      cell: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-[#0F172A]">
            {row.invoiceNumber}
          </p>
          <p className="text-xs text-[#64748B]">
            {row.workOrder?.serviceRequest?.title || "Service Work Order"}
          </p>
        </div>
      ),
    },
    {
      key: "breakdown",
      header: "Breakdown",
      cell: (row) => (
        <div className="text-xs text-[#525E70] tabular-nums">
          <span>Labor {formatCurrency(row.laborCost)}</span>
          {row.partsCost > 0 ? (
            <span> · Parts {formatCurrency(row.partsCost)}</span>
          ) : null}
          {row.tax > 0 ? <span> · Tax {formatCurrency(row.tax)}</span> : null}
        </div>
      ),
    },
    {
      key: "total",
      header: "Total",
      cell: (row) => (
        <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
          {formatCurrency(row.totalAmount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <div className="space-y-0.5">
          <StatusBadge status={row.status} />
          {row.paidAt ? (
            <p className="text-[11px] text-[#64748B]">
              Paid {formatDate(row.paidAt)}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedInvoiceId(row.id)}
          >
            <Eye className="h-3.5 w-3.5" />
            Details
          </Button>
          {row.status === "ISSUED" ? (
            <Button
              type="button"
              size="sm"
              disabled={payMutation.isPending}
              onClick={() => payMutation.mutate(row)}
            >
              <CreditCard className="h-3.5 w-3.5" />
              {initiatingInvoice?.id === row.id ? "Starting..." : "Pay Now"}
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  const invoiceDetail = detailQuery.data?.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices & Billing"
        description="Inspect itemized labor and parts invoices and settle outstanding balances online via SSLCommerz."
      />

      <SslcommerzCheckoutPanel />

      <div className="grid gap-3 rounded-xl border border-[#E4E2DC] bg-white p-4 sm:grid-cols-3">
        <SearchInput
          value={searchTerm}
          onChange={(val) => setParams({ searchTerm: val || null })}
          placeholder="Search invoice number (e.g. INV-)..."
          aria-label="Search invoice number"
          className="sm:col-span-2"
        />

        <Select
          value={status}
          onValueChange={(val) => setParams({ status: val })}
        >
          <SelectTrigger aria-label="Filter invoice status">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="ISSUED">Issued (Unpaid)</SelectItem>
            <SelectItem value="PAID">Paid</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={invoicesQuery.data?.data ?? []}
        rowKey={(row) => row.id}
        isLoading={invoicesQuery.isLoading}
        meta={invoicesQuery.data?.meta}
        onPageChange={(nextPage) => setParams({ page: nextPage })}
        emptyTitle="No invoices found"
        emptyDescription="Invoices appear here once a technician completes your work order and an admin issues billing."
        emptyAction={
          searchTerm || status !== "ALL" ? (
            <Button type="button" variant="outline" onClick={resetParams}>
              Clear Filters
            </Button>
          ) : undefined
        }
      />

      <Dialog
        open={Boolean(selectedInvoiceId)}
        onOpenChange={(open) => !open && setSelectedInvoiceId(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-[#1D4ED8]" />
              <DialogTitle>
                {invoiceDetail?.invoiceNumber || "Invoice Details"}
              </DialogTitle>
            </div>
            <DialogDescription>
              Issued {invoiceDetail ? formatDate(invoiceDetail.createdAt) : ""}
            </DialogDescription>
          </DialogHeader>

          {detailQuery.isLoading || !invoiceDetail ? (
            <p className="py-6 text-sm text-[#525E70]">Loading invoice...</p>
          ) : (
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between rounded-lg bg-[#F8F7F4] p-3.5">
                <div>
                  <p className="font-medium text-[#0F172A]">
                    {invoiceDetail.workOrder?.serviceRequest?.title ||
                      "Field Service"}
                  </p>
                  <p className="text-xs text-[#525E70]">
                    Technician:{" "}
                    {invoiceDetail.workOrder?.technician?.user?.name || "N/A"}
                  </p>
                </div>
                <StatusBadge status={invoiceDetail.status} />
              </div>

              <div className="space-y-2 rounded-lg border border-[#E4E2DC] p-4 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#525E70]">Labor Cost</span>
                  <span>{formatCurrency(invoiceDetail.laborCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525E70]">Parts & Materials</span>
                  <span>{formatCurrency(invoiceDetail.partsCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525E70]">Tax</span>
                  <span>{formatCurrency(invoiceDetail.tax)}</span>
                </div>
                <div className="flex justify-between border-t border-[#E4E2DC] pt-2 font-heading text-base font-bold text-[#0F172A]">
                  <span>Total Amount</span>
                  <span>{formatCurrency(invoiceDetail.totalAmount)}</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-between gap-2 pt-2 no-print">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                >
                  <Printer className="h-4 w-4" />
                  Print
                </Button>
                {invoiceDetail.status === "ISSUED" ? (
                  <Button
                    type="button"
                    size="sm"
                    disabled={payMutation.isPending}
                    onClick={() => payMutation.mutate(invoiceDetail)}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Proceed to SSLCommerz
                  </Button>
                ) : null}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
