"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Eye, UserPlus, X } from "lucide-react";
import { DispatchTechnicianDialog } from "@/components/admin/dispatch-technician-dialog";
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
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import type {
  ApiResponse,
  ServiceCategory,
  ServiceRequest,
  ServiceRequestStatus,
} from "@/types/api";

export function AdminRequestsView() {
  const queryClient = useQueryClient();
  const { page, getParam, setParams, resetParams } = useUrlFilters();

  const q = getParam("q");
  const status = getParam("status", "ALL");
  const priority = getParam("priority", "ALL");
  const categoryId = getParam("categoryId", "ALL");

  const [detailRequest, setDetailRequest] = useState<ServiceRequest | null>(
    null,
  );
  const [dispatchRequest, setDispatchRequest] = useState<ServiceRequest | null>(
    null,
  );

  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", "10");
  if (q) queryParams.set("q", q);
  if (status !== "ALL") queryParams.set("status", status);
  if (priority !== "ALL") queryParams.set("priority", priority);
  if (categoryId !== "ALL") queryParams.set("categoryId", categoryId);

  const requestsQueryKey = ["admin-requests", queryParams.toString()];

  const requestsQuery = useQuery({
    queryKey: requestsQueryKey,
    queryFn: () =>
      apiFetch<ServiceRequest[]>(
        `/service-requests?${queryParams.toString()}`,
      ),
  });

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiFetch<ServiceCategory[]>("/categories"),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      nextStatus,
    }: {
      id: string;
      nextStatus: ServiceRequestStatus;
    }) =>
      apiFetch<ServiceRequest>(`/service-requests/${id}`, {
        method: "PATCH",
        body: { status: nextStatus },
      }),
    onMutate: async ({ id, nextStatus }) => {
      await queryClient.cancelQueries({ queryKey: ["admin-requests"] });
      const prev =
        queryClient.getQueryData<ApiResponse<ServiceRequest[]>>(
          requestsQueryKey,
        );
      if (prev) {
        queryClient.setQueryData<ApiResponse<ServiceRequest[]>>(
          requestsQueryKey,
          {
            ...prev,
            data: prev.data.map((req) =>
              req.id === id ? { ...req, status: nextStatus } : req,
            ),
          },
        );
      }
      return { prev };
    },
    onSuccess: (_res, vars) => {
      toast.success(`Request marked ${vars.nextStatus.toLowerCase()}`);
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(requestsQueryKey, ctx.prev);
      }
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Failed to update request status",
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-requests"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard-stats"] });
    },
  });

  const columns: DataTableColumn<ServiceRequest>[] = [
    {
      key: "title",
      header: "Service Request",
      cell: (row) => (
        <div className="space-y-0.5 max-w-[250px]">
          <p className="font-medium text-[#0F172A] line-clamp-1">{row.title}</p>
          <p className="text-xs text-[#64748B]">
            {row.category?.name || "General"} · {row.customer?.name || "Customer"}
          </p>
        </div>
      ),
    },
    {
      key: "location",
      header: "Location & Slot",
      cell: (row) => (
        <div className="text-xs">
          <p className="text-[#0F172A]">{row.city}</p>
          <p className="font-mono text-[#64748B] tabular-nums">
            {formatDate(row.preferredDate)} · {row.preferredTime}
          </p>
        </div>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      cell: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => (
        <div className="space-y-0.5">
          <StatusBadge status={row.status} />
          {row.workOrder ? (
            <p className="text-[11px] text-[#525E70]">
              {row.workOrder.technician?.user?.name || "Assigned"}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Triage",
      className: "text-right",
      cell: (row) => {
        const canTriage = row.status === "PENDING";
        const canDispatch =
          (row.status === "PENDING" || row.status === "APPROVED") &&
          !row.workOrder;
        return (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDetailRequest(row)}
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>
            {canDispatch ? (
              <Button
                type="button"
                size="sm"
                variant="amber"
                onClick={() => setDispatchRequest(row)}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Dispatch
              </Button>
            ) : null}
            {canTriage ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  disabled={statusMutation.isPending}
                  onClick={() =>
                    statusMutation.mutate({
                      id: row.id,
                      nextStatus: "APPROVED",
                    })
                  }
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={statusMutation.isPending}
                  onClick={() =>
                    statusMutation.mutate({
                      id: row.id,
                      nextStatus: "REJECTED",
                    })
                  }
                  className="text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  <X className="h-3.5 w-3.5" />
                  Reject
                </Button>
              </>
            ) : null}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Requests Queue"
        description="Review incoming customer maintenance tickets, approve requests, and coordinate technician dispatch."
      />

      <div className="grid gap-3 rounded-xl border border-[#E4E2DC] bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <SearchInput
          value={q}
          onChange={(val) => setParams({ q: val || null })}
          placeholder="Search title, city, address..."
          aria-label="Search requests"
          className="lg:col-span-2"
        />

        <Select
          value={status}
          onValueChange={(val) => setParams({ status: val })}
        >
          <SelectTrigger aria-label="Filter status">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
            <SelectItem value="ASSIGNED">Assigned</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={priority}
          onValueChange={(val) => setParams({ priority: val })}
        >
          <SelectTrigger aria-label="Filter priority">
            <SelectValue placeholder="All Priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Priorities</SelectItem>
            <SelectItem value="LOW">Low</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="HIGH">High</SelectItem>
            <SelectItem value="URGENT">Urgent</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={categoryId}
          onValueChange={(val) => setParams({ categoryId: val })}
        >
          <SelectTrigger aria-label="Filter category">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Categories</SelectItem>
            {(categoriesQuery.data?.data ?? []).map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={requestsQuery.data?.data ?? []}
        rowKey={(row) => row.id}
        isLoading={requestsQuery.isLoading}
        meta={requestsQuery.data?.meta}
        onPageChange={(nextPage) => setParams({ page: nextPage })}
        emptyTitle="No service requests found"
        emptyDescription="Clear active filters to see all customer requests."
        emptyAction={
          <Button type="button" variant="outline" onClick={resetParams}>
            Reset Filters
          </Button>
        }
      />

      <Dialog
        open={Boolean(detailRequest)}
        onOpenChange={(open) => !open && setDetailRequest(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{detailRequest?.title}</DialogTitle>
            <DialogDescription>
              Submitted by {detailRequest?.customer?.name} (
              {detailRequest?.contactPhone})
            </DialogDescription>
          </DialogHeader>
          {detailRequest ? (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <StatusBadge status={detailRequest.status} />
                <PriorityBadge priority={detailRequest.priority} />
              </div>
              <p className="text-[#334155] leading-relaxed">
                {detailRequest.description}
              </p>
              <div className="rounded-lg bg-[#F8F7F4] p-3.5 text-xs space-y-1">
                <p>
                  <span className="font-semibold">Address:</span>{" "}
                  {detailRequest.address}, {detailRequest.city}
                </p>
                <p>
                  <span className="font-semibold">Preferred Window:</span>{" "}
                  {formatDate(detailRequest.preferredDate)} at{" "}
                  {detailRequest.preferredTime}
                </p>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <DispatchTechnicianDialog
        request={dispatchRequest}
        onClose={() => setDispatchRequest(null)}
      />
    </div>
  );
}
