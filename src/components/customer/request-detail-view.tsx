"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  MapPin,
  Phone,
  Star,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/empty-state";
import { PriorityBadge, StatusBadge } from "@/components/shared/status-badge";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { createReviewSchema } from "@/lib/validations";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import type { Review, ServiceRequest, WorkOrder } from "@/types/api";

type ReviewInput = z.input<typeof createReviewSchema>;
type ReviewOutput = z.output<typeof createReviewSchema>;

const TIMELINE_STAGES = [
  { key: "SUBMITTED", label: "Request Submitted" },
  { key: "SCHEDULED", label: "Technician Scheduled" },
  { key: "EN_ROUTE", label: "En Route" },
  { key: "IN_PROGRESS", label: "Work In Progress" },
  { key: "COMPLETED", label: "Completed" },
];

function getActiveStageIndex(
  reqStatus: ServiceRequest["status"],
  woStatus?: WorkOrder["status"],
): number {
  if (reqStatus === "CANCELLED" || reqStatus === "REJECTED") return -1;
  if (!woStatus) return reqStatus === "ASSIGNED" ? 1 : 0;
  if (woStatus === "SCHEDULED") return 1;
  if (woStatus === "EN_ROUTE") return 2;
  if (woStatus === "IN_PROGRESS") return 3;
  if (woStatus === "COMPLETED") return 4;
  return 0;
}

export function RequestDetailView({ requestId }: { requestId: string }) {
  const queryClient = useQueryClient();
  const [reviewOpen, setReviewOpen] = useState(false);

  const requestQuery = useQuery({
    queryKey: ["service-request", requestId],
    queryFn: () => apiFetch<ServiceRequest>(`/service-requests/${requestId}`),
  });

  const requestData = requestQuery.data?.data;
  const workOrderId = requestData?.workOrder?.id;

  const workOrderQuery = useQuery({
    queryKey: ["work-order", workOrderId],
    queryFn: () => apiFetch<WorkOrder>(`/work-orders/${workOrderId}`),
    enabled: Boolean(workOrderId),
  });

  const workOrder = workOrderQuery.data?.data;

  const reviewForm = useForm<ReviewInput, unknown, ReviewOutput>({
    resolver: zodResolver(createReviewSchema),
    defaultValues: {
      workOrderId: "",
      rating: 5,
      comment: "",
    },
  });

  const selectedRating = useWatch({
    control: reviewForm.control,
    name: "rating",
  });

  const reviewMutation = useMutation({
    mutationFn: (values: ReviewOutput) =>
      apiFetch<Review>("/reviews", {
        method: "POST",
        body: values,
      }),
    onSuccess: () => {
      toast.success("Thank you for submitting your technician review.");
      setReviewOpen(false);
      queryClient.invalidateQueries({ queryKey: ["work-order", workOrderId] });
      queryClient.invalidateQueries({ queryKey: ["service-request", requestId] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError ? err.message : "Failed to submit review",
      );
    },
  });

  if (requestQuery.isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 lg:col-span-7 rounded-xl" />
          <Skeleton className="h-72 lg:col-span-5 rounded-xl" />
        </div>
      </div>
    );
  }

  if (requestQuery.isError || !requestData) {
    return (
      <EmptyState
        title="Service request not found"
        description="This request may have been removed or belongs to another account."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard">Back to My Requests</Link>
          </Button>
        }
      />
    );
  }

  const activeStage = getActiveStageIndex(
    requestData.status,
    workOrder?.status ?? requestData.workOrder?.status,
  );
  const canSubmitReview =
    workOrder?.status === "COMPLETED" && !workOrder.review;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Requests
        </Link>

        {canSubmitReview ? (
          <Button
            type="button"
            variant="amber"
            onClick={() => {
              reviewForm.reset({
                workOrderId: workOrder.id,
                rating: 5,
                comment: "",
              });
              setReviewOpen(true);
            }}
          >
            <Star className="h-4 w-4" />
            Rate Technician
          </Button>
        ) : null}
      </div>

      <Card>
        <CardContent className="p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={requestData.status} />
                <PriorityBadge priority={requestData.priority} />
                <span className="text-xs font-medium text-[#525E70]">
                  {requestData.category?.name || "Service Request"}
                </span>
              </div>
              <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
                {requestData.title}
              </h1>
            </div>
            <p className="font-mono text-xs text-[#64748B]">
              Logged {formatDateTime(requestData.createdAt)}
            </p>
          </div>

          {activeStage >= 0 ? (
            <div className="grid gap-2 border-t border-[#E4E2DC] pt-5 sm:grid-cols-5">
              {TIMELINE_STAGES.map((stage, idx) => {
                const done = idx <= activeStage;
                return (
                  <div
                    key={stage.key}
                    className={`rounded-lg border px-3 py-2.5 text-xs ${
                      done
                        ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                        : "border-[#E4E2DC] bg-[#F8F7F4] text-[#64748B]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold">
                        0{idx + 1}
                      </span>
                      {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
                    </div>
                    <p className="mt-1 font-medium">{stage.label}</p>
                  </div>
                );
              })}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Issue & Site Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p className="leading-relaxed text-[#334155]">
                {requestData.description}
              </p>
              <div className="grid gap-3 rounded-lg bg-[#F8F7F4] p-4 sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#64748B]">Location</p>
                    <p className="font-medium text-[#0F172A]">
                      {requestData.address}, {requestData.city}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CalendarClock className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#64748B]">Preferred Window</p>
                    <p className="font-medium text-[#0F172A] tabular-nums">
                      {formatDate(requestData.preferredDate)} ·{" "}
                      {requestData.preferredTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="h-4 w-4 text-[#15803D] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-[#64748B]">Contact Phone</p>
                    <p className="font-mono text-xs font-medium text-[#0F172A]">
                      {requestData.contactPhone}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {workOrder?.serviceReport ? (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-[#15803D]" />
                  <CardTitle>Technician Completion Report</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
                    Problem Found
                  </p>
                  <p className="mt-1 text-[#0F172A]">
                    {workOrder.serviceReport.problemFound}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
                    Work Performed
                  </p>
                  <p className="mt-1 text-[#0F172A]">
                    {workOrder.serviceReport.workSummary}
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 rounded-lg bg-[#F8F7F4] p-3.5">
                  <div>
                    <p className="text-xs text-[#64748B]">Parts Used</p>
                    <p className="font-medium text-[#0F172A]">
                      {workOrder.serviceReport.partsUsed || "None"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Labor Hours</p>
                    <p className="font-mono font-semibold text-[#0F172A] tabular-nums">
                      {workOrder.serviceReport.laborHours} hrs
                    </p>
                  </div>
                </div>
                {workOrder.serviceReport.customerSignatureUrl ? (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
                      Sign-Off / Attachment
                    </p>
                    <a
                      href={workOrder.serviceReport.customerSignatureUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-medium text-[#1D4ED8] hover:underline break-all"
                    >
                      {workOrder.serviceReport.customerSignatureUrl}
                    </a>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Work Order & Technician</CardTitle>
                {workOrder ? <StatusBadge status={workOrder.status} /> : null}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              {!workOrder ? (
                <p className="text-[#525E70]">
                  Waiting for dispatcher assignment. Once scheduled, technician
                  details and live visit status will appear here.
                </p>
              ) : (
                <>
                  <div className="flex items-start gap-3 rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] p-3.5">
                    <UserCheck className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[#0F172A]">
                        {workOrder.technician?.user?.name || "Technician"}
                      </p>
                      <p className="font-mono text-xs text-[#525E70]">
                        {workOrder.technician?.user?.phone || "No phone listed"}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Slot: {formatDate(workOrder.scheduledDate)} ·{" "}
                        <span className="font-mono">
                          {workOrder.startTime} - {workOrder.endTime}
                        </span>
                      </p>
                    </div>
                  </div>
                  {workOrder.adminNotes ? (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
                        Dispatch Notes
                      </p>
                      <p className="mt-1 text-[#334155]">
                        {workOrder.adminNotes}
                      </p>
                    </div>
                  ) : null}
                  {workOrder.technicianNotes ? (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
                        Technician Field Notes
                      </p>
                      <p className="mt-1 text-[#334155]">
                        {workOrder.technicianNotes}
                      </p>
                    </div>
                  ) : null}
                </>
              )}
            </CardContent>
          </Card>

          {workOrder?.invoice ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Invoice Summary</CardTitle>
                  <StatusBadge status={workOrder.invoice.status} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="font-mono text-xs text-[#525E70]">
                  {workOrder.invoice.invoiceNumber}
                </p>
                <div className="space-y-1.5 border-t border-[#E4E2DC] pt-3 tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#525E70]">Labor</span>
                    <span>{formatCurrency(workOrder.invoice.laborCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#525E70]">Parts</span>
                    <span>{formatCurrency(workOrder.invoice.partsCost)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#525E70]">Tax</span>
                    <span>{formatCurrency(workOrder.invoice.tax)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#E4E2DC] pt-2 font-heading text-base font-bold text-[#0F172A]">
                    <span>Total</span>
                    <span>{formatCurrency(workOrder.invoice.totalAmount)}</span>
                  </div>
                </div>

                <Button asChild className="w-full">
                  <Link href="/dashboard/invoices">
                    <CreditCard className="h-4 w-4" />
                    {workOrder.invoice.status === "PAID"
                      ? "View Paid Invoice"
                      : "Pay via SSLCommerz"}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {workOrder?.review ? (
            <Card>
              <CardHeader>
                <CardTitle>Your Review</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < workOrder.review!.rating
                          ? "fill-[#F59E0B] text-[#F59E0B]"
                          : "text-[#CBD5E1]"
                      }`}
                    />
                  ))}
                </div>
                {workOrder.review.comment ? (
                  <p className="text-[#334155]">{workOrder.review.comment}</p>
                ) : null}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Technician Service</DialogTitle>
            <DialogDescription>
              Share feedback for {workOrder?.technician?.user?.name || "your technician"}.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={reviewForm.handleSubmit((values) =>
              reviewMutation.mutate(values),
            )}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label>Rating</Label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => reviewForm.setValue("rating", starValue)}
                    className="rounded-md p-1.5 hover:bg-[#FFFBEB] cursor-pointer"
                    aria-label={`Rate ${starValue} stars`}
                  >
                    <Star
                      className={`h-6 w-6 ${
                        starValue <= Number(selectedRating ?? 5)
                          ? "fill-[#F59E0B] text-[#F59E0B]"
                          : "text-[#CBD5E1]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-comment">Comment (optional)</Label>
              <Textarea
                id="review-comment"
                rows={3}
                placeholder="How was punctuality, communication, and repair quality?"
                {...reviewForm.register("comment")}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={reviewMutation.isPending}>
                {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
