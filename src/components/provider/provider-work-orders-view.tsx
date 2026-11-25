"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Navigation,
  Play,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { StatCard } from "@/components/shared/stat-card";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { useAuthUser } from "@/hooks/use-auth-user";
import { useUrlFilters } from "@/hooks/use-url-filters";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { formatDate } from "@/lib/utils";
import {
  type ApiResponse,
  type WorkOrder,
  type WorkOrderStatus,
} from "@/types/api";

export function ProviderWorkOrdersView() {
  const queryClient = useQueryClient();
  const { data: user } = useAuthUser();
  const { page, getParam, setParams, resetParams } = useUrlFilters();

  const status = getParam("status", "ALL");
  const scheduledDate = getParam("scheduledDate");

  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", "10");
  queryParams.set("sortBy", "scheduledDate");
  queryParams.set("sortOrder", "desc");
  if (status !== "ALL") queryParams.set("status", status);
  if (scheduledDate) queryParams.set("scheduledDate", scheduledDate);

  const queryKey = ["provider-work-orders", queryParams.toString()];

  const workOrdersQuery = useQuery({
    queryKey,
    queryFn: () =>
      apiFetch<WorkOrder[]>(`/work-orders/my-assigned?${queryParams.toString()}`),
  });

  const summaryQuery = useQuery({
    queryKey: ["provider-work-orders-summary"],
    queryFn: () =>
      apiFetch<WorkOrder[]>("/work-orders/my-assigned?limit=100"),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, nextStatus }: { id: string; nextStatus: WorkOrderStatus }) =>
      apiFetch<WorkOrder>(`/work-orders/${id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      }),
    onMutate: async ({ id, nextStatus }) => {
      await queryClient.cancelQueries({ queryKey: ["provider-work-orders"] });
      const previousList =
        queryClient.getQueryData<ApiResponse<WorkOrder[]>>(queryKey);

      if (previousList) {
        queryClient.setQueryData<ApiResponse<WorkOrder[]>>(queryKey, {
          ...previousList,
          data: previousList.data.map((item) =>
            item.id === id ? { ...item, status: nextStatus } : item,
          ),
        });
      }
      return { previousList };
    },
    onSuccess: (_res, vars) => {
      toast.success(`Work order updated to ${vars.nextStatus.replace("_", " ")}`);
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previousList) {
        queryClient.setQueryData(queryKey, ctx.previousList);
      }
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to update job status",
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["provider-work-orders"] });
      queryClient.invalidateQueries({
        queryKey: ["provider-work-orders-summary"],
      });
    },
  });

  const allOrders = summaryQuery.data?.data ?? [];
  const activeCount = allOrders.filter((w) =>
    ["SCHEDULED", "EN_ROUTE", "IN_PROGRESS"].includes(w.status),
  ).length;
  const completedCount = allOrders.filter(
    (w) => w.status === "COMPLETED",
  ).length;

  const columns: DataTableColumn<WorkOrder>[] = [
    {
      key: "job",
      header: "Work Order",
      cell: (row) => (
        <div className="space-y-0.5 max-w-[260px]">
          <Link
            href={`/provider/work-orders/${row.id}`}
            className="font-medium text-[#0F172A] hover:text-[#1D4ED8] hover:underline line-clamp-1"
          >
            {row.serviceRequest?.title || "Service Visit"}
          </Link>
          <p className="text-xs text-[#64748B]">
            {row.serviceRequest?.category?.name || "Maintenance"} ·{" "}
            {row.serviceRequest?.customer?.name || "Customer"}
          </p>
        </div>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      cell: (row) =>
        row.serviceRequest?.priority ? (
          <PriorityBadge priority={row.serviceRequest.priority} />
        ) : (
          <span className="text-xs text-[#64748B]">Standard</span>
        ),
    },
    {
      key: "slot",
      header: "Scheduled Window",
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
      key: "actions",
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-2">
          {row.status === "SCHEDULED" ? (
            <Button
              type="button"
              size="sm"
              variant="amber"
              disabled={statusMutation.isPending}
              onClick={() =>
                statusMutation.mutate({ id: row.id, nextStatus: "EN_ROUTE" })
              }
            >
              <Navigation className="h-3.5 w-3.5" />
              En Route
            </Button>
          ) : null}
          {row.status === "EN_ROUTE" ? (
            <Button
              type="button"
              size="sm"
              disabled={statusMutation.isPending}
              onClick={() =>
                statusMutation.mutate({ id: row.id, nextStatus: "IN_PROGRESS" })
              }
            >
              <Play className="h-3.5 w-3.5" />
              Start Work
            </Button>
          ) : null}
          <Button asChild variant="outline" size="sm">
            <Link href={`/provider/work-orders/${row.id}`}>
              {row.status === "IN_PROGRESS" ? "Submit Report" : "Details"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assigned Work Orders"
        description="Track scheduled customer visits, update live field status, and log service completion reports."
        action={
          <Button asChild variant="outline">
            <Link href="/provider/profile">Manage Availability</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Assigned"
          value={summaryQuery.data?.meta?.total ?? allOrders.length}
          icon={Briefcase}
          tone="blue"
        />
        <StatCard
          title="Active Queue"
          value={activeCount}
          hint="Scheduled, En Route or In Progress"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Completed Visits"
          value={completedCount}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Dispatch Status"
          value={user?.technicianProfile?.isAvailable ? "Online" : "Offline"}
          hint="Toggle inside Availability & Profile"
          icon={Calendar}
          tone="slate"
        />
      </div>

      <div className="grid gap-3 rounded-xl border border-[#E4E2DC] bg-white p-4 sm:grid-cols-3">
        <Select
          value={status}
          onValueChange={(val) => setParams({ status: val })}
        >
          <SelectTrigger aria-label="Filter work order status">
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

        <Input
          type="date"
          value={scheduledDate}
          onChange={(e) => setParams({ scheduledDate: e.target.value || null })}
          aria-label="Filter by scheduled date"
        />

        {(status !== "ALL" || scheduledDate) ? (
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
        emptyTitle="No work orders assigned"
        emptyDescription="Dispatched work orders will appear here once an admin assigns a service request to your schedule."
      />
    </div>
  );
}
