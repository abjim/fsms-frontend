"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, Receipt } from "lucide-react";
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
import { useUrlFilters } from "@/hooks/use-url-filters";
import { apiFetch } from "@/lib/api-client";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Invoice } from "@/types/api";

export function AdminInvoicesView() {
  const { page, getParam, setParams, resetParams } = useUrlFilters();
  const searchTerm = getParam("searchTerm");
  const status = getParam("status", "ALL");

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", "10");
  if (searchTerm) queryParams.set("searchTerm", searchTerm);
  if (status !== "ALL") queryParams.set("status", status);

  const invoicesQuery = useQuery({
    queryKey: ["admin-invoices", queryParams.toString()],
    queryFn: () =>
      apiFetch<Invoice[]>(`/invoices?${queryParams.toString()}`),
  });

  const detailQuery = useQuery({
    queryKey: ["admin-invoice-detail", selectedId],
    queryFn: () => apiFetch<Invoice>(`/invoices/${selectedId}`),
    enabled: Boolean(selectedId),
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
            {row.workOrder?.serviceRequest?.title || "Service Order"}
          </p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (row) => (
        <div className="text-xs">
          <p className="font-medium text-[#0F172A]">
            {row.customer?.name || "Customer"}
          </p>
          <p className="text-[#64748B]">{row.customer?.email || ""}</p>
        </div>
      ),
    },
    {
      key: "amount",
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
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "created",
      header: "Issued",
      cell: (row) => (
        <span className="text-xs text-[#64748B]">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: "action",
      header: "Details",
      className: "text-right",
      cell: (row) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSelectedId(row.id)}
        >
          <Eye className="h-3.5 w-3.5" />
          Inspect
        </Button>
      ),
    },
  ];

  const detail = detailQuery.data?.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices & Revenue Ledger"
        description="Track issued customer invoices, inspect itemized costs, and verify SSLCommerz settlements."
      />

      <div className="grid gap-3 rounded-xl border border-[#E4E2DC] bg-white p-4 sm:grid-cols-3">
        <SearchInput
          value={searchTerm}
          onChange={(val) => setParams({ searchTerm: val || null })}
          placeholder="Search invoice number (INV-)..."
          aria-label="Search invoices"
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
            <SelectItem value="ISSUED">Issued</SelectItem>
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
        emptyTitle="No invoices match filters"
        emptyDescription="Issue invoices for completed work orders or reset active filters."
        emptyAction={
          searchTerm || status !== "ALL" ? (
            <Button type="button" variant="outline" onClick={resetParams}>
              Reset Filters
            </Button>
          ) : undefined
        }
      />

      <Dialog
        open={Boolean(selectedId)}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-[#1D4ED8]" />
              <DialogTitle>{detail?.invoiceNumber || "Invoice"}</DialogTitle>
            </div>
            <DialogDescription>
              Customer: {detail?.customer?.name} ({detail?.customer?.email})
            </DialogDescription>
          </DialogHeader>
          {detailQuery.isLoading || !detail ? (
            <p className="py-6 text-sm text-[#525E70]">Loading invoice...</p>
          ) : (
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <StatusBadge status={detail.status} />
                <span className="text-xs text-[#64748B]">
                  {detail.paidAt
                    ? `Paid ${formatDate(detail.paidAt)}`
                    : `Issued ${formatDate(detail.createdAt)}`}
                </span>
              </div>
              <div className="space-y-2 rounded-lg border border-[#E4E2DC] p-4 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#525E70]">Labor</span>
                  <span>{formatCurrency(detail.laborCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525E70]">Parts</span>
                  <span>{formatCurrency(detail.partsCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525E70]">Tax</span>
                  <span>{formatCurrency(detail.tax)}</span>
                </div>
                <div className="flex justify-between border-t border-[#E4E2DC] pt-2 font-heading font-bold">
                  <span>Total</span>
                  <span>{formatCurrency(detail.totalAmount)}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
