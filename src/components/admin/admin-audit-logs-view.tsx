"use client";

import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { RoleBadge } from "@/components/shared/status-badge";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { apiFetch } from "@/lib/api-client";
import { formatDateTime } from "@/lib/utils";
import type { AuditLog } from "@/types/api";

const AUDIT_ACTIONS = [
  "SERVICE_REQUEST_CREATED",
  "SERVICE_REQUEST_STATUS_UPDATED",
  "SERVICE_REQUEST_CANCELLED",
  "SERVICE_REQUEST_DELETED",
  "WORK_ORDER_ASSIGNED",
  "WORK_ORDER_STATUS_CHANGED",
  "SERVICE_REPORT_SUBMITTED",
  "INVOICE_GENERATED",
  "PAYMENT_COMPLETED",
  "PAYMENT_FAILED",
  "PAYMENT_CANCELLED",
  "REVIEW_SUBMITTED",
  "USER_STATUS_UPDATED",
  "USER_ROLE_UPDATED",
];

const AUDIT_ENTITIES = [
  "ServiceRequest",
  "WorkOrder",
  "ServiceReport",
  "Invoice",
  "Payment",
  "Review",
  "User",
];

export function AdminAuditLogsView() {
  const { page, getParam, setParams, resetParams } = useUrlFilters();
  const action = getParam("action", "ALL");
  const entity = getParam("entity", "ALL");

  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", "15");
  if (action !== "ALL") queryParams.set("action", action);
  if (entity !== "ALL") queryParams.set("entity", entity);

  const logsQuery = useQuery({
    queryKey: ["admin-audit-logs", queryParams.toString()],
    queryFn: () =>
      apiFetch<AuditLog[]>(`/admin/audit-logs?${queryParams.toString()}`),
  });

  const columns: DataTableColumn<AuditLog>[] = [
    {
      key: "action",
      header: "Action",
      cell: (row) => (
        <span className="rounded-md border border-[#E4E2DC] bg-[#F8F7F4] px-2 py-1 font-mono text-[11px] font-semibold text-[#0F172A]">
          {row.action}
        </span>
      ),
    },
    {
      key: "entity",
      header: "Entity",
      cell: (row) => (
        <div className="text-xs">
          <p className="font-medium text-[#0F172A]">{row.entity}</p>
          <p className="font-mono text-[11px] text-[#64748B]">
            {row.entityId.slice(0, 12)}
          </p>
        </div>
      ),
    },
    {
      key: "actor",
      header: "Actor",
      cell: (row) =>
        row.user ? (
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-[#0F172A]">
              {row.user.name}
            </p>
            <RoleBadge role={row.user.role} />
          </div>
        ) : (
          <span className="text-xs text-[#64748B]">System</span>
        ),
    },
    {
      key: "details",
      header: "Details",
      cell: (row) => (
        <span className="font-mono text-[11px] text-[#475569] line-clamp-2 max-w-xs">
          {row.details || "N/A"}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Timestamp",
      cell: (row) => (
        <span className="font-mono text-xs text-[#64748B]">
          {formatDateTime(row.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Audit Logs"
        description="Immutable operational log of work order assignments, status changes, invoices, payments, and user role updates."
      />

      <div className="grid gap-3 rounded-xl border border-[#E4E2DC] bg-white p-4 sm:grid-cols-3">
        <Select
          value={action}
          onValueChange={(val) => setParams({ action: val })}
        >
          <SelectTrigger aria-label="Filter audit action">
            <SelectValue placeholder="All Actions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Actions</SelectItem>
            {AUDIT_ACTIONS.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={entity}
          onValueChange={(val) => setParams({ entity: val })}
        >
          <SelectTrigger aria-label="Filter entity">
            <SelectValue placeholder="All Entities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Entities</SelectItem>
            {AUDIT_ENTITIES.map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {(action !== "ALL" || entity !== "ALL") ? (
          <Button type="button" variant="outline" onClick={resetParams}>
            Clear Filters
          </Button>
        ) : null}
      </div>

      <DataTable
        columns={columns}
        data={logsQuery.data?.data ?? []}
        rowKey={(row) => row.id}
        isLoading={logsQuery.isLoading}
        meta={logsQuery.data?.meta}
        onPageChange={(nextPage) => setParams({ page: nextPage })}
        emptyTitle="No audit logs found"
        emptyDescription="System mutations automatically write audit records here."
      />
    </div>
  );
}
