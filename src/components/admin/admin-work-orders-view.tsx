"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ClipboardCheck, Eye, Receipt } from "lucide-react";
import { GenerateInvoiceDialog } from "@/components/admin/generate-invoice-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { apiFetch } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import type { TechnicianProfile, WorkOrder } from "@/types/api";

export function AdminWorkOrdersView() {
  const { page, getParam, setParams, resetParams } = useUrlFilters();
  const status = getParam("status", "ALL");
  const scheduledDate = getParam("scheduledDate");
  const technicianId = getParam("technicianId", "ALL");

  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<WorkOrder | null>(null);

  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", "10");
  if (status !== "ALL") queryParams.set("status", status);
  if (scheduledDate) queryParams.set("scheduledDate", scheduledDate);
  if (technicianId !== "ALL") queryParams.set("technicianId", technicianId);

  const workOrdersQuery = useQuery({
    queryKey: ["admin-work-orders", queryParams.toString()],
    queryFn: () =>
      apiFetch<WorkOrder[]>(`/work-orders?${queryParams.toString()}`),
  });

  const techsQuery = useQuery({
    queryKey: ["admin-wo-technicians"],
    queryFn: () => apiFetch<TechnicianProfile[]>("/technicians?limit=50"),
  });

  const columns: DataTableColumn<WorkOrder>[] = [
    {
      key: "request",
      header: "Work Order",
      cell: (row) => (
        <div className="space-y-0.5 max-w-[240px]">
          <p className="font-medium text-[#0F172A] line-clamp-1">
            {row.serviceRequest?.title || "Service Work Order"}
          </p>
          <p className="text-xs text-[#64748B]">
            Customer: {row.serviceRequest?.customer?.name || "N/A"}
          </p>
        </div>
      ),
    },
    {
      key: "technician",
      header: "Technician",
      cell: (row) => (
        <div className="text-xs">
          <p className="font-medium text-[#0F172A]">
            {row.technician?.user?.name || "Assigned"}
          </p>
          <p className="font-mono text-[#64748B]">
            {row.technician?.user?.phone || ""}
          </p>
        </div>
      ),
    },
    {
      key: "slot",
      header: "Schedule",
      cell: (row) => (
        <div className="text-xs">
          <p className="font-medium text-[#0F172A]">
            {formatDate(row.scheduledDate)}
          </p>
          <p className="font-mono text-[#64748B] tabular-nums">
            {row.startTime} - {row.endTime}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "billing",
      header: "Invoice",
      cell: (row) =>
        row.invoice ? (
          <div className="space-y-0.5">
            <span className="font-mono text-xs text-[#0F172A]">
              {row.invoice.invoiceNumber}
            </span>
            <div>
              <StatusBadge status={row.invoice.status} />
            </div>
          </div>
        ) : (
          <span className="text-xs text-[#64748B]">Not issued</span>
        ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          {row.status === "COMPLETED" && !row.invoice ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setInvoiceOrder(row)}
            >
              <Receipt className="h-3.5 w-3.5" />
              Invoice
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedOrder(row)}
          >
            <Eye className="h-3.5 w-3.5" />
            Inspect
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Work Orders Monitor"
        description="Monitor technician execution progress, review completion reports, and issue customer invoices."
      />

      <div className="grid gap-3 rounded-xl border border-[#E4E2DC] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          value={status}
          onValueChange={(val) => setParams({ status: val })}
        >
          <SelectTrigger aria-label="Filter status">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="SCHEDULED">Scheduled</SelectItem>
            <SelectItem value="EN_ROUTE">En Route</SelectItem>
            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={technicianId}
          onValueChange={(val) => setParams({ technicianId: val })}
        >
          <SelectTrigger aria-label="Filter technician">
            <SelectValue placeholder="All Technicians" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Technicians</SelectItem>
            {(techsQuery.data?.data ?? []).map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.user?.name || "Technician"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          type="date"
          value={scheduledDate}
          onChange={(e) => setParams({ scheduledDate: e.target.value || null })}
          aria-label="Filter scheduled date"
        />

        {(status !== "ALL" || technicianId !== "ALL" || scheduledDate) ? (
          <Button type="button" variant="outline" onClick={resetParams}>
            Reset Filters
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={workOrdersQuery.data?.data ?? []}
        rowKey={(row) => row.id}
        isLoading={workOrdersQuery.isLoading}
        meta={workOrdersQuery.data?.meta}
        onPageChange={(nextPage) => setParams({ page: nextPage })}
        emptyTitle="No work orders found"
        emptyDescription="Dispatch a technician from Service Requests to create a new work order."
      />

      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {selectedOrder?.serviceRequest?.title || "Work Order Detail"}
            </DialogTitle>
            <DialogDescription>
              Assigned to {selectedOrder?.technician?.user?.name} ·{" "}
              {selectedOrder ? formatDate(selectedOrder.scheduledDate) : ""}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <StatusBadge status={selectedOrder.status} />
                <span className="font-mono text-xs text-[#64748B]">
                  {selectedOrder.startTime} - {selectedOrder.endTime}
                </span>
              </div>

              {selectedOrder.serviceReport ? (
                <div className="space-y-2 rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] p-4 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-[#15803D]">
                    <ClipboardCheck className="h-4 w-4" />
                    <span>Service Completion Report</span>
                  </div>
                  <p>
                    <span className="font-semibold">Problem:</span>{" "}
                    {selectedOrder.serviceReport.problemFound}
                  </p>
                  <p>
                    <span className="font-semibold">Summary:</span>{" "}
                    {selectedOrder.serviceReport.workSummary}
                  </p>
                  <p>
                    <span className="font-semibold">Parts:</span>{" "}
                    {selectedOrder.serviceReport.partsUsed || "None"} ·{" "}
                    <span className="font-mono">
                      {selectedOrder.serviceReport.laborHours} hrs
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#525E70]">
                  No service completion report filed yet.
                </p>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <GenerateInvoiceDialog
        workOrder={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />
    </div>
  );
}
