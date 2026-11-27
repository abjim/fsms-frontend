"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Navigation,
  Phone,
  Play,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/empty-state";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { ServiceReportForm } from "@/components/provider/service-report-form";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { formatDate, formatDateTime } from "@/lib/utils";
import type { ApiResponse, WorkOrder, WorkOrderStatus } from "@/types/api";

export function WorkOrderDetailView({ workOrderId }: { workOrderId: string }) {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState("");

  const detailQueryKey = ["provider-work-order", workOrderId];

  const orderQuery = useQuery({
    queryKey: detailQueryKey,
    queryFn: () => apiFetch<WorkOrder>(`/work-orders/${workOrderId}`),
  });

  const statusMutation = useMutation({
    mutationFn: (nextStatus: WorkOrderStatus) =>
      apiFetch<WorkOrder>(`/work-orders/${workOrderId}/status`, {
        method: "PATCH",
        body: {
          status: nextStatus,
          technicianNotes: notes.trim() || undefined,
        },
      }),
    onMutate: async (nextStatus) => {
      await queryClient.cancelQueries({ queryKey: detailQueryKey });
      const prev =
        queryClient.getQueryData<ApiResponse<WorkOrder>>(detailQueryKey);
      if (prev) {
        queryClient.setQueryData<ApiResponse<WorkOrder>>(detailQueryKey, {
          ...prev,
          data: {
            ...prev.data,
            status: nextStatus,
            technicianNotes: notes.trim() || prev.data.technicianNotes,
          },
        });
      }
      return { prev };
    },
    onSuccess: (_res, nextStatus) => {
      toast.success(`Work order marked ${nextStatus.replace("_", " ")}`);
      setNotes("");
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(detailQueryKey, ctx.prev);
      }
      toast.error(
        err instanceof ApiRequestError ? err.message : "Failed to update status",
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: detailQueryKey });
      queryClient.invalidateQueries({ queryKey: ["provider-work-orders"] });
    },
  });

  if (orderQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  const order = orderQuery.data?.data;
  if (orderQuery.isError || !order) {
    return (
      <EmptyState
        title="Work order not found"
        description="Check that this work order is assigned to your technician account."
        action={
          <Button asChild variant="outline">
            <Link href="/provider">Back to Work Orders</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/provider"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Assigned Work Orders
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <StatusBadge status={order.status} />
                  {order.serviceRequest?.priority ? (
                    <PriorityBadge priority={order.serviceRequest.priority} />
                  ) : null}
                </div>
                <span className="font-mono text-xs text-[#64748B]">
                  Scheduled {formatDate(order.scheduledDate)} ·{" "}
                  {order.startTime} - {order.endTime}
                </span>
              </div>

              <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
                {order.serviceRequest?.title || "Field Service Assignment"}
              </h1>
              <p className="text-sm leading-relaxed text-[#334155]">
                {order.serviceRequest?.description}
              </p>

              <div className="grid gap-3 rounded-lg bg-[#F8F7F4] p-4 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#64748B]">Customer Site</p>
                    <p className="font-medium text-[#0F172A]">
                      {order.serviceRequest?.address},{" "}
                      {order.serviceRequest?.city}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="h-4 w-4 text-[#15803D] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#64748B]">Customer Contact</p>
                    <p className="font-medium text-[#0F172A]">
                      {order.serviceRequest?.customer?.name} ·{" "}
                      <span className="font-mono text-xs">
                        {order.serviceRequest?.contactPhone ||
                          order.serviceRequest?.customer?.phone}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CalendarClock className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#64748B]">Category</p>
                    <p className="font-medium text-[#0F172A]">
                      {order.serviceRequest?.category?.name || "General"}
                    </p>
                  </div>
                </div>
              </div>

              {order.adminNotes ? (
                <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]">
                  <span className="font-semibold">Dispatcher Note:</span>{" "}
                  {order.adminNotes}
                </div>
              ) : null}
            </CardContent>
          </Card>

          {order.serviceReport ? (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-[#15803D]" />
                  <CardTitle>Submitted Completion Report</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
                    Problem Found
                  </p>
                  <p className="mt-1 text-[#0F172A]">
                    {order.serviceReport.problemFound}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
                    Work Summary
                  </p>
                  <p className="mt-1 text-[#0F172A]">
                    {order.serviceReport.workSummary}
                  </p>
                </div>
                <div className="flex flex-wrap gap-6 rounded-lg bg-[#F8F7F4] p-3 text-xs">
                  <div>
                    <span className="text-[#64748B]">Parts:</span>{" "}
                    <span className="font-medium text-[#0F172A]">
                      {order.serviceReport.partsUsed || "None"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Labor Hours:</span>{" "}
                    <span className="font-mono font-semibold text-[#0F172A]">
                      {order.serviceReport.laborHours} hrs
                    </span>
                  </div>
                </div>
                {order.serviceReport.customerSignatureUrl ? (
                  <div className="pt-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
                      Customer Sign-Off Attachment
                    </p>
                    <a
                      href={order.serviceReport.customerSignatureUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block text-xs font-medium text-[#1D4ED8] hover:underline break-all"
                    >
                      {order.serviceReport.customerSignatureUrl}
                    </a>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ) : order.status !== "CANCELLED" ? (
            <ServiceReportForm workOrderId={order.id} />
          ) : null}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>Visit Status Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.status === "COMPLETED" || order.status === "CANCELLED" ? (
                <div className="rounded-lg bg-[#F8F7F4] p-4 text-sm text-[#475569]">
                  This work order is{" "}
                  <span className="font-semibold text-[#0F172A]">
                    {order.status}
                  </span>
                  {order.completedAt
                    ? ` (${formatDateTime(order.completedAt)})`
                    : ""}
                  . No further status transitions are available.
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="tech-notes">
                      Technician Field Notes (optional)
                    </Label>
                    <Textarea
                      id="tech-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Log arrival notes, diagnostic findings, or cancellation reason..."
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {order.status === "SCHEDULED" ? (
                      <Button
                        type="button"
                        variant="amber"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate("EN_ROUTE")}
                      >
                        <Navigation className="h-4 w-4" />
                        Mark En Route
                      </Button>
                    ) : null}

                    {order.status === "EN_ROUTE" ? (
                      <Button
                        type="button"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate("IN_PROGRESS")}
                      >
                        <Play className="h-4 w-4" />
                        Start Field Work
                      </Button>
                    ) : null}

                    {order.status === "IN_PROGRESS" ? (
                      <Button
                        type="button"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate("COMPLETED")}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Mark Completed
                      </Button>
                    ) : null}

                    {(order.status === "SCHEDULED" ||
                      order.status === "EN_ROUTE") ? (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={statusMutation.isPending}
                        onClick={() => statusMutation.mutate("CANCELLED")}
                        className="text-[#DC2626] hover:bg-[#FEF2F2]"
                      >
                        <XCircle className="h-4 w-4" />
                        Cancel Visit
                      </Button>
                    ) : null}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
