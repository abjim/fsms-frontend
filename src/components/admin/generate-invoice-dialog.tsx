"use client";

import { useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Receipt } from "lucide-react";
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
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { generateInvoiceSchema } from "@/lib/validations";
import { formatCurrency } from "@/lib/utils";
import type { Invoice, WorkOrder } from "@/types/api";

type InvoiceInput = z.input<typeof generateInvoiceSchema>;
type InvoiceOutput = z.output<typeof generateInvoiceSchema>;

export function GenerateInvoiceDialog({
  workOrder,
  onClose,
}: {
  workOrder: WorkOrder | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();

  const form = useForm<InvoiceInput, unknown, InvoiceOutput>({
    resolver: zodResolver(generateInvoiceSchema),
    defaultValues: {
      workOrderId: "",
      laborCost: 0,
      partsCost: 0,
      tax: 0,
    },
  });

  useEffect(() => {
    if (!workOrder) return;
    const hours = workOrder.serviceReport?.laborHours ?? 1;
    const rate = workOrder.technician?.hourlyRate || 500;
    const suggestedLabor = Math.round(hours * rate);
    form.reset({
      workOrderId: workOrder.id,
      laborCost: suggestedLabor,
      partsCost: 0,
      tax: Math.round(suggestedLabor * 0.05),
    });
  }, [workOrder, form]);

  const laborCost = Number(useWatch({ control: form.control, name: "laborCost" }) || 0);
  const partsCost = Number(useWatch({ control: form.control, name: "partsCost" }) || 0);
  const tax = Number(useWatch({ control: form.control, name: "tax" }) || 0);
  const grandTotal = laborCost + partsCost + tax;

  const generateMutation = useMutation({
    mutationFn: (values: InvoiceOutput) =>
      apiFetch<Invoice>("/invoices/generate", {
        method: "POST",
        body: values,
      }),
    onSuccess: (res) => {
      toast.success(`Invoice ${res.data.invoiceNumber} generated`);
      queryClient.invalidateQueries({ queryKey: ["admin-work-orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard-stats"] });
      onClose();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to generate invoice",
      );
    },
  });

  return (
    <Dialog open={Boolean(workOrder)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Generate Customer Invoice</DialogTitle>
          <DialogDescription>
            Issue an invoice for{" "}
            {workOrder?.serviceRequest?.title || "completed work order"}.
          </DialogDescription>
        </DialogHeader>

        {workOrder?.serviceReport ? (
          <div className="rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] p-3 text-xs space-y-1">
            <p>
              <span className="font-semibold">Report Labor:</span>{" "}
              <span className="font-mono">
                {workOrder.serviceReport.laborHours} hrs
              </span>
            </p>
            <p>
              <span className="font-semibold">Parts Used:</span>{" "}
              {workOrder.serviceReport.partsUsed || "None listed"}
            </p>
          </div>
        ) : null}

        <form
          onSubmit={form.handleSubmit((vals) => generateMutation.mutate(vals))}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="inv-labor">Labor Cost (BDT)</Label>
              <Input
                id="inv-labor"
                type="number"
                min="0"
                step="1"
                {...form.register("laborCost")}
              />
              {form.formState.errors.laborCost ? (
                <p className="text-xs text-[#DC2626]">
                  {form.formState.errors.laborCost.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inv-parts">Parts Cost (BDT)</Label>
              <Input
                id="inv-parts"
                type="number"
                min="0"
                step="1"
                {...form.register("partsCost")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="inv-tax">Tax (BDT)</Label>
              <Input
                id="inv-tax"
                type="number"
                min="0"
                step="1"
                {...form.register("tax")}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-[#EFF6FF] px-4 py-3 text-sm font-semibold text-[#1D4ED8] tabular-nums">
            <span>Invoice Total</span>
            <span className="font-mono text-base">
              {formatCurrency(grandTotal)}
            </span>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={generateMutation.isPending}>
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Issuing...
                </>
              ) : (
                <>
                  <Receipt className="h-4 w-4" />
                  Issue Invoice
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
