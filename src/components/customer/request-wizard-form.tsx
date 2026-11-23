"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  MapPin,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CategoryIcon } from "@/components/shared/category-icon";
import { PageHeader } from "@/components/shared/page-header";
import { PriorityBadge } from "@/components/shared/status-badge";
import { useAuthUser } from "@/hooks/use-auth-user";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { createServiceRequestSchema } from "@/lib/validations";
import { cn, formatDate } from "@/lib/utils";
import { useRequestWizardStore } from "@/store/request-wizard-store";
import type { Priority, ServiceCategory, ServiceRequest } from "@/types/api";

type RequestFormValues = z.infer<typeof createServiceRequestSchema>;

const STEPS = [
  { num: 1 as const, label: "Service & Issue", icon: Wrench },
  { num: 2 as const, label: "Site Location", icon: MapPin },
  { num: 3 as const, label: "Schedule & Review", icon: CalendarClock },
];

const TIME_PRESETS = ["09:00", "11:00", "14:00", "16:00"];
const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export function RequestWizardForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user } = useAuthUser();
  const { step, draft, setStep, updateDraft, resetDraft } =
    useRequestWizardStore();

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiFetch<ServiceCategory[]>("/categories"),
  });

  const form = useForm<RequestFormValues>({
    resolver: zodResolver(createServiceRequestSchema),
    defaultValues: draft,
  });

  const watched = useWatch({ control: form.control });

  useEffect(() => {
    if (user) {
      if (!form.getValues("address") && user.address) {
        form.setValue("address", user.address);
      }
      if (!form.getValues("contactPhone") && user.phone) {
        form.setValue("contactPhone", user.phone);
      }
    }
  }, [user, form]);

  useEffect(() => {
    if (watched) {
      updateDraft(watched as Partial<RequestFormValues>);
    }
  }, [watched, updateDraft]);

  const createMutation = useMutation({
    mutationFn: (values: RequestFormValues) =>
      apiFetch<ServiceRequest>("/service-requests", {
        method: "POST",
        body: values,
      }),
    onSuccess: (res) => {
      toast.success("Service request submitted for dispatch");
      resetDraft();
      queryClient.invalidateQueries({ queryKey: ["customer-requests"] });
      queryClient.invalidateQueries({
        queryKey: ["customer-requests-summary"],
      });
      router.push(`/dashboard/requests/${res.data.id}`);
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Failed to submit service request",
      );
    },
  });

  const handleNextStep = async () => {
    if (step === 1) {
      const ok = await form.trigger([
        "categoryId",
        "priority",
        "title",
        "description",
      ]);
      if (ok) setStep(2);
      return;
    }
    if (step === 2) {
      const ok = await form.trigger(["city", "address", "contactPhone"]);
      if (ok) setStep(3);
    }
  };

  const categories = categoriesQuery.data?.data ?? [];
  const selectedCategory = categories.find(
    (c) => c.id === form.getValues("categoryId"),
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Requests
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            resetDraft();
            form.reset();
            toast.info("Draft cleared");
          }}
        >
          Reset Draft
        </Button>
      </div>

      <PageHeader
        title="New Service Request"
        description="Complete the three steps below so our dispatch desk can match a certified technician to your schedule."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((item) => {
          const Icon = item.icon;
          const active = step === item.num;
          const done = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num < step) setStep(item.num);
              }}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors",
                active
                  ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                  : done
                    ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] cursor-pointer"
                    : "border-[#E4E2DC] bg-white text-[#64748B]",
              )}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-current/20">
                {done ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </span>
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase">
                  Step 0{item.num}
                </p>
                <p className="text-sm font-semibold">{item.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {step === 1
              ? "1. Select Trade Category & Describe Fault"
              : step === 2
                ? "2. Site Address & On-Site Contact"
                : "3. Preferred Visit Time & Confirmation"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit((vals) => createMutation.mutate(vals))}
            className="space-y-5"
          >
            {step === 1 ? (
              <div className="space-y-5">
                <div className="space-y-2">
                  <Label>Service Category</Label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {categories.map((cat) => {
                      const isSelected =
                        watched?.categoryId === cat.id ||
                        form.getValues("categoryId") === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() =>
                            form.setValue("categoryId", cat.id, {
                              shouldValidate: true,
                            })
                          }
                          className={cn(
                            "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer",
                            isSelected
                              ? "border-[#1D4ED8] bg-[#EFF6FF]"
                              : "border-[#E4E2DC] bg-white hover:bg-[#FAF9F6]",
                          )}
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E4E2DC] text-[#1D4ED8]">
                            <CategoryIcon icon={cat.icon} className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[#0F172A]">
                              {cat.name}
                            </p>
                            <p className="text-xs text-[#525E70] line-clamp-2">
                              {cat.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {form.formState.errors.categoryId ? (
                    <p className="text-xs text-[#DC2626]">
                      {form.formState.errors.categoryId.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label>Urgency / Priority</Label>
                  <div className="flex flex-wrap gap-2">
                    {PRIORITIES.map((p) => {
                      const active =
                        (watched?.priority ?? form.getValues("priority")) === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => form.setValue("priority", p)}
                          className={cn(
                            "rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer",
                            active
                              ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                              : "border-[#D6D3CB] bg-white text-[#475569] hover:bg-[#F8F7F4]",
                          )}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="wiz-title">Request Title</Label>
                  <Input
                    id="wiz-title"
                    placeholder="e.g. Office 3rd Floor AC Cooling Failure"
                    {...form.register("title")}
                  />
                  {form.formState.errors.title ? (
                    <p className="text-xs text-[#DC2626]">
                      {form.formState.errors.title.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="wiz-desc">Detailed Problem Description</Label>
                  <Textarea
                    id="wiz-desc"
                    rows={4}
                    placeholder="Describe symptoms, error codes, breaker trips, or equipment model..."
                    {...form.register("description")}
                  />
                  {form.formState.errors.description ? (
                    <p className="text-xs text-[#DC2626]">
                      {form.formState.errors.description.message}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="wiz-city">City</Label>
                    <Input
                      id="wiz-city"
                      placeholder="Dhaka"
                      {...form.register("city")}
                    />
                    {form.formState.errors.city ? (
                      <p className="text-xs text-[#DC2626]">
                        {form.formState.errors.city.message}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="wiz-phone">On-Site Contact Phone</Label>
                    <Input
                      id="wiz-phone"
                      placeholder="017XXXXXXXX"
                      {...form.register("contactPhone")}
                    />
                    {form.formState.errors.contactPhone ? (
                      <p className="text-xs text-[#DC2626]">
                        {form.formState.errors.contactPhone.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="wiz-address">Full Site Address</Label>
                  <Textarea
                    id="wiz-address"
                    rows={3}
                    placeholder="House / Road / Sector / Floor details"
                    {...form.register("address")}
                  />
                  {form.formState.errors.address ? (
                    <p className="text-xs text-[#DC2626]">
                      {form.formState.errors.address.message}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="wiz-date">Preferred Date</Label>
                    <Input
                      id="wiz-date"
                      type="date"
                      {...form.register("preferredDate")}
                    />
                    {form.formState.errors.preferredDate ? (
                      <p className="text-xs text-[#DC2626]">
                        {form.formState.errors.preferredDate.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="wiz-time">Preferred Arrival Time</Label>
                    <Input
                      id="wiz-time"
                      type="time"
                      {...form.register("preferredTime")}
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {TIME_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => form.setValue("preferredTime", preset)}
                          className="rounded border border-[#D6D3CB] bg-[#F8F7F4] px-2 py-0.5 font-mono text-[11px] text-[#334155] hover:bg-[#EFECE5] cursor-pointer"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] p-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-heading font-semibold text-[#0F172A]">
                      <ClipboardCheck className="h-4 w-4 text-[#1D4ED8]" />
                      <span>Review Service Request</span>
                    </div>
                    <PriorityBadge priority={form.getValues("priority")} />
                  </div>
                  <div className="grid gap-2 text-xs text-[#334155] sm:grid-cols-2">
                    <p>
                      <span className="font-semibold">Category:</span>{" "}
                      {selectedCategory?.name || "Selected"}
                    </p>
                    <p>
                      <span className="font-semibold">Window:</span>{" "}
                      {formatDate(form.getValues("preferredDate"))} at{" "}
                      <span className="font-mono">
                        {form.getValues("preferredTime")}
                      </span>
                    </p>
                    <p>
                      <span className="font-semibold">Location:</span>{" "}
                      {form.getValues("address")}, {form.getValues("city")}
                    </p>
                    <p>
                      <span className="font-semibold">Contact:</span>{" "}
                      <span className="font-mono">
                        {form.getValues("contactPhone")}
                      </span>
                    </p>
                  </div>
                  <div className="border-t border-[#E4E2DC] pt-2">
                    <p className="font-semibold text-[#0F172A]">
                      {form.getValues("title")}
                    </p>
                    <p className="mt-1 text-xs text-[#525E70]">
                      {form.getValues("description")}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="flex items-center justify-between border-t border-[#E4E2DC] pt-4">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((step - 1) as 1 | 2)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous Step
                </Button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <Button type="button" onClick={handleNextStep}>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Submit Service Request
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
