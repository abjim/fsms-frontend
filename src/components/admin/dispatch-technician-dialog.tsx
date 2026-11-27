"use client";

import { useEffect, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertTriangle, CalendarCheck, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { assignWorkOrderSchema } from "@/lib/validations";
import { formatCurrency, getDayLabel } from "@/lib/utils";
import type { ServiceRequest, TechnicianProfile, WorkOrder } from "@/types/api";

type AssignValues = z.infer<typeof assignWorkOrderSchema>;

interface DispatchTechnicianDialogProps {
  request: ServiceRequest | null;
  onClose: () => void;
}

export function DispatchTechnicianDialog({
  request,
  onClose,
}: DispatchTechnicianDialogProps) {
  const queryClient = useQueryClient();

  const techsQuery = useQuery({
    queryKey: ["dispatch-technicians"],
    queryFn: () => apiFetch<TechnicianProfile[]>("/technicians?limit=50"),
    enabled: Boolean(request),
  });

  const form = useForm<AssignValues>({
    resolver: zodResolver(assignWorkOrderSchema),
    defaultValues: {
      serviceRequestId: "",
      technicianId: "",
      scheduledDate: "",
      startTime: "10:00",
      endTime: "12:00",
      adminNotes: "",
    },
  });

  useEffect(() => {
    if (!request) return;
    const defaultStart = request.preferredTime || "10:00";
    const [hh, mm] = defaultStart.split(":").map(Number);
    const endHour = Number.isFinite(hh) ? Math.min(23, hh + 2) : 12;
    const defaultEnd = `${String(endHour).padStart(2, "0")}:${String(
      Number.isFinite(mm) ? mm : 0,
    ).padStart(2, "0")}`;

    form.reset({
      serviceRequestId: request.id,
      technicianId: "",
      scheduledDate: request.preferredDate.slice(0, 10),
      startTime: defaultStart,
      endTime: defaultEnd,
      adminNotes: "",
    });
  }, [request, form]);

  const selectedTechId = useWatch({
    control: form.control,
    name: "technicianId",
  });
  const selectedDate = useWatch({
    control: form.control,
    name: "scheduledDate",
  });
  const startTime = useWatch({ control: form.control, name: "startTime" });
  const endTime = useWatch({ control: form.control, name: "endTime" });

  const existingBookingsQuery = useQuery({
    queryKey: ["tech-bookings", selectedTechId, selectedDate],
    queryFn: () =>
      apiFetch<WorkOrder[]>(
        `/work-orders?technicianId=${selectedTechId}&scheduledDate=${selectedDate}&limit=25`,
      ),
    enabled: Boolean(selectedTechId && selectedDate),
  });

  const technicians = techsQuery.data?.data ?? [];
  const selectedTech = technicians.find((t) => t.id === selectedTechId);

  const scheduleCheck = useMemo(() => {
    if (!selectedTech || !selectedDate) return null;

    const parts = selectedDate.split("-").map(Number);
    if (parts.length !== 3) return null;
    const target = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
    const dayOfWeek = target.getDay();

    const daySlot = selectedTech.availabilities?.find(
      (slot) => slot.dayOfWeek === dayOfWeek,
    );

    const activeOrders = (existingBookingsQuery.data?.data ?? []).filter((w) =>
      ["SCHEDULED", "EN_ROUTE", "IN_PROGRESS"].includes(w.status),
    );

    const hasOverlap =
      Boolean(startTime && endTime) &&
      activeOrders.some(
        (order) => startTime < order.endTime && endTime > order.startTime,
      );

    const outsideHours =
      Boolean(daySlot && startTime && endTime) &&
      (startTime < daySlot!.startTime || endTime > daySlot!.endTime);

    return {
      dayName: getDayLabel(dayOfWeek),
      daySlot,
      activeOrders,
      hasOverlap,
      outsideHours,
      unavailable: !selectedTech.isAvailable,
    };
  }, [selectedTech, selectedDate, startTime, endTime, existingBookingsQuery.data]);

  const assignMutation = useMutation({
    mutationFn: (values: AssignValues) =>
      apiFetch<WorkOrder>("/work-orders/assign", {
        method: "POST",
        body: values,
      }),
    onSuccess: () => {
      toast.success("Technician dispatched and work order created");
      queryClient.invalidateQueries({ queryKey: ["admin-requests"] });
      queryClient.invalidateQueries({ queryKey: ["admin-work-orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard-stats"] });
      onClose();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to assign technician",
      );
    },
  });

  return (
    <Dialog open={Boolean(request)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Dispatch Technician</DialogTitle>
          <DialogDescription>
            Assign {request?.title} ({request?.city}) to an available technician
            without overlapping schedules.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit((vals) => assignMutation.mutate(vals))}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="disp-tech">Select Technician</Label>
            <select
              id="disp-tech"
              className="h-10 w-full rounded-lg border border-[#D6D3CB] bg-white px-3 text-sm"
              {...form.register("technicianId")}
            >
              <option value="">Choose technician...</option>
              {technicians.map((tech) => (
                <option key={tech.id} value={tech.id} disabled={!tech.isAvailable}>
                  {tech.user?.name || "Technician"} · {tech.city} ·{" "}
                  {tech.isAvailable
                    ? `${formatCurrency(tech.hourlyRate)}/hr (${tech.avgRating.toFixed(1)}★)`
                    : "Offline"}
                </option>
              ))}
            </select>
            {form.formState.errors.technicianId ? (
              <p className="text-xs text-[#DC2626]">
                {form.formState.errors.technicianId.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="disp-date">Scheduled Date</Label>
              <Input
                id="disp-date"
                type="date"
                {...form.register("scheduledDate")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="disp-start">Start Time</Label>
              <Input
                id="disp-start"
                type="time"
                {...form.register("startTime")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="disp-end">End Time</Label>
              <Input
                id="disp-end"
                type="time"
                {...form.register("endTime")}
              />
            </div>
          </div>
          {form.formState.errors.endTime ? (
            <p className="text-xs text-[#DC2626]">
              {form.formState.errors.endTime.message}
            </p>
          ) : null}

          {scheduleCheck ? (
            <div className="space-y-2 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] p-3.5 text-xs">
              {scheduleCheck.unavailable ? (
                <p className="flex items-center gap-1.5 font-medium text-[#DC2626]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Technician is currently marked unavailable.
                </p>
              ) : !scheduleCheck.daySlot ? (
                <p className="flex items-center gap-1.5 font-medium text-[#DC2626]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Technician does not work on {scheduleCheck.dayName}.
                </p>
              ) : (
                <p className="flex items-center gap-1.5 font-medium text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Working hours on {scheduleCheck.dayName}:{" "}
                  <span className="font-mono">
                    {scheduleCheck.daySlot.startTime} -{" "}
                    {scheduleCheck.daySlot.endTime}
                  </span>
                </p>
              )}

              {scheduleCheck.outsideHours ? (
                <p className="flex items-center gap-1.5 font-medium text-[#B45309]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Selected time falls outside technician working hours.
                </p>
              ) : null}

              {scheduleCheck.activeOrders.length > 0 ? (
                <div className="space-y-1 pt-1 border-t border-[#E4E2DC]">
                  <p className="font-semibold text-[#334155]">
                    Booked Visits on {selectedDate}:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {scheduleCheck.activeOrders.map((wo) => (
                      <span
                        key={wo.id}
                        className="rounded border border-[#D6D3CB] bg-white px-2 py-0.5 font-mono text-[11px]"
                      >
                        {wo.startTime} - {wo.endTime}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {scheduleCheck.hasOverlap ? (
                <p className="flex items-center gap-1.5 font-semibold text-[#DC2626]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Conflict detected: overlaps an active visit!
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="disp-notes">Dispatcher Notes (optional)</Label>
            <Textarea
              id="disp-notes"
              rows={2}
              placeholder="Access instructions, contact details, or parts guidance..."
              {...form.register("adminNotes")}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={assignMutation.isPending}>
              {assignMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Assigning...
                </>
              ) : (
                <>
                  <CalendarCheck className="h-4 w-4" />
                  Confirm Assignment
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
