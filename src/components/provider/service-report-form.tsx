"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, ClipboardCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CloudinarySignatureUpload } from "@/components/provider/cloudinary-signature-upload";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { submitServiceReportSchema } from "@/lib/validations";
import type { ServiceReport } from "@/types/api";

type ReportInput = z.input<typeof submitServiceReportSchema>;
type ReportOutput = z.output<typeof submitServiceReportSchema>;

export function ServiceReportForm({ workOrderId }: { workOrderId: string }) {
  const queryClient = useQueryClient();

  const form = useForm<ReportInput, unknown, ReportOutput>({
    resolver: zodResolver(submitServiceReportSchema),
    defaultValues: {
      workOrderId,
      problemFound: "",
      workSummary: "",
      partsUsed: "",
      laborHours: 1,
      customerSignatureUrl: "",
    },
  });

  const signatureUrl =
    useWatch({ control: form.control, name: "customerSignatureUrl" }) ?? "";

  const submitMutation = useMutation({
    mutationFn: (values: ReportOutput) =>
      apiFetch<ServiceReport>("/service-reports", {
        method: "POST",
        body: {
          workOrderId: values.workOrderId,
          problemFound: values.problemFound,
          workSummary: values.workSummary,
          partsUsed: values.partsUsed || undefined,
          laborHours: values.laborHours,
          customerSignatureUrl: values.customerSignatureUrl || undefined,
        },
      }),
    onSuccess: () => {
      toast.success("Service report submitted and work order marked COMPLETED");
      queryClient.invalidateQueries({
        queryKey: ["provider-work-order", workOrderId],
      });
      queryClient.invalidateQueries({ queryKey: ["provider-work-orders"] });
      queryClient.invalidateQueries({
        queryKey: ["provider-work-orders-summary"],
      });
      queryClient.invalidateQueries({
        queryKey: ["provider-earnings-orders"],
      });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Failed to submit service report",
      );
    },
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-[#1D4ED8]" />
          <CardTitle>Submit Service Completion Report</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={form.handleSubmit((vals) => submitMutation.mutate(vals))}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="rep-problem">Problem Found on Site</Label>
            <Textarea
              id="rep-problem"
              rows={3}
              placeholder="e.g. Faulty 32A circuit breaker and oxidized neutral terminal"
              {...form.register("problemFound")}
            />
            {form.formState.errors.problemFound ? (
              <p className="text-xs text-[#DC2626]">
                {form.formState.errors.problemFound.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rep-summary">Work Performed Summary</Label>
            <Textarea
              id="rep-summary"
              rows={3}
              placeholder="e.g. Replaced double-pole breaker, re-terminated neutral bus, verified load test"
              {...form.register("workSummary")}
            />
            {form.formState.errors.workSummary ? (
              <p className="text-xs text-[#DC2626]">
                {form.formState.errors.workSummary.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="rep-parts">Parts Replaced / Used</Label>
              <Input
                id="rep-parts"
                placeholder="e.g. 32A MCB (1 unit), Copper lug (2)"
                {...form.register("partsUsed")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rep-hours">Billable Labor Hours</Label>
              <Input
                id="rep-hours"
                type="number"
                step="0.5"
                min="0.5"
                {...form.register("laborHours")}
              />
              {form.formState.errors.laborHours ? (
                <p className="text-xs text-[#DC2626]">
                  {form.formState.errors.laborHours.message}
                </p>
              ) : null}
            </div>
          </div>

          <CloudinarySignatureUpload
            value={signatureUrl}
            onChange={(url) => form.setValue("customerSignatureUrl", url)}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Report...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Submit Report & Complete Work Order
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
