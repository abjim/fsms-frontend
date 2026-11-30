"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarClock, Info, KeyRound, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/page-header";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import { useAuthUser } from "@/hooks/use-auth-user";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { LOCKED_DEMO_EMAILS, WORK_WEEK_ORDER } from "@/lib/constants";
import { changePasswordSchema, updateProfileSchema } from "@/lib/validations";
import { getDayLabel } from "@/lib/utils";
import type { TechnicianAvailability, TechnicianProfile, User } from "@/types/api";

type ProfileInput = z.input<typeof updateProfileSchema>;
type ProfileOutput = z.output<typeof updateProfileSchema>;
type PasswordValues = z.infer<typeof changePasswordSchema>;

interface DaySlotDraft {
  dayOfWeek: number;
  enabled: boolean;
  startTime: string;
  endTime: string;
}

export function ProviderProfileView() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useAuthUser();

  const [isAvailableDraft, setIsAvailableDraft] = useState<boolean | null>(
    null,
  );
  const [slotsDraft, setSlotsDraft] = useState<DaySlotDraft[] | null>(null);

  const isAvailable =
    isAvailableDraft ?? user?.technicianProfile?.isAvailable ?? true;

  const derivedSlots: DaySlotDraft[] = (() => {
    const avail = user?.technicianProfile?.availabilities;
    if (!avail) {
      return WORK_WEEK_ORDER.map((day) => ({
        dayOfWeek: day,
        enabled: day !== 5,
        startTime: "09:00",
        endTime: "18:00",
      }));
    }
    const existingMap = new Map(avail.map((a) => [a.dayOfWeek, a]));
    return WORK_WEEK_ORDER.map((day) => {
      const found = existingMap.get(day);
      return {
        dayOfWeek: day,
        enabled: Boolean(found),
        startTime: found?.startTime ?? "09:00",
        endTime: found?.endTime ?? "18:00",
      };
    });
  })();

  const slots = slotsDraft ?? derivedSlots;
  const setSlots = setSlotsDraft;

  const profileForm = useForm<ProfileInput, unknown, ProfileOutput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: "",
      phone: "",
      address: "",
      city: "Dhaka",
      serviceArea: "",
      skillsText: "",
      experienceYears: 0,
      hourlyRate: 0,
      bio: "",
    },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { oldPassword: "", newPassword: "" },
  });

  useEffect(() => {
    if (!user) return;
    const tp = user.technicianProfile;

    profileForm.reset({
      name: user.name,
      phone: user.phone ?? "",
      address: user.address ?? "",
      city: tp?.city ?? "Dhaka",
      serviceArea: tp?.serviceArea ?? "",
      skillsText: (tp?.skills ?? []).join(", "),
      experienceYears: tp?.experienceYears ?? 0,
      hourlyRate: tp?.hourlyRate ?? 0,
      bio: tp?.bio ?? "",
    });
  }, [user, profileForm]);

  const statusMutation = useMutation({
    mutationFn: (nextVal: boolean) =>
      apiFetch<TechnicianProfile>("/technicians/status", {
        method: "PATCH",
        body: { isAvailable: nextVal },
      }),
    onMutate: (nextVal) => {
      const prev = isAvailable;
      setIsAvailableDraft(nextVal);
      return { prev };
    },
    onSuccess: (res) => {
      setIsAvailableDraft(null);
      toast.success(
        res.data.isAvailable
          ? "Marked available for new dispatches"
          : "Marked unavailable for new dispatches",
      );
      queryClient.invalidateQueries({ queryKey: ["auth", "session"] });
    },
    onError: (err, _vars, ctx) => {
      if (ctx) setIsAvailableDraft(ctx.prev);
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to toggle status",
      );
    },
  });

  const availabilityMutation = useMutation({
    mutationFn: (payload: {
      slots: Array<{ dayOfWeek: number; startTime: string; endTime: string }>;
    }) =>
      apiFetch<TechnicianAvailability[]>("/technicians/availability", {
        method: "PUT",
        body: payload,
      }),
    onSuccess: () => {
      setSlotsDraft(null);
      toast.success("Weekly schedule updated");
      queryClient.invalidateQueries({ queryKey: ["auth", "session"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Failed to save schedule",
      );
    },
  });

  const profileMutation = useMutation({
    mutationFn: (values: ProfileOutput) =>
      apiFetch<User>("/users/me", {
        method: "PATCH",
        body: {
          name: values.name,
          phone: values.phone || undefined,
          address: values.address || undefined,
          city: values.city || undefined,
          serviceArea: values.serviceArea || undefined,
          bio: values.bio || undefined,
          experienceYears: values.experienceYears,
          hourlyRate: values.hourlyRate,
          skills: values.skillsText
            ? values.skillsText
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
        },
      }),
    onSuccess: () => {
      toast.success("Technician profile saved");
      queryClient.invalidateQueries({ queryKey: ["auth", "session"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to update profile",
      );
    },
  });

  const passwordMutation = useMutation({
    mutationFn: (values: PasswordValues) =>
      apiFetch<{ message: string }>("/auth/change-password", {
        method: "POST",
        body: values,
      }),
    onSuccess: () => {
      toast.success("Password changed");
      passwordForm.reset();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to update password",
      );
    },
  });

  const saveSchedule = () => {
    const activeSlots = slots
      .filter((s) => s.enabled)
      .map(({ dayOfWeek, startTime, endTime }) => ({
        dayOfWeek,
        startTime,
        endTime,
      }));

    const invalid = activeSlots.some((s) => s.startTime >= s.endTime);
    if (invalid) {
      toast.error("End time must be later than start time for each active day.");
      return;
    }

    availabilityMutation.mutate({ slots: activeSlots });
  };

  if (isLoading || !user) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  const isLockedDemo = LOCKED_DEMO_EMAILS.includes(user.email.toLowerCase());

  return (
    <div className="space-y-6">
      <PageHeader
        title="Availability & Technician Profile"
        description="Control dispatch availability, configure weekly working hours, and keep skills and rates current."
      />

      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h2 className="font-heading text-base font-semibold text-[#0F172A]">
                Live Dispatch Status
              </h2>
              <AvailabilityBadge isAvailable={isAvailable} />
            </div>
            <p className="text-sm text-[#525E70]">
              When turned off, admins cannot assign new work orders to your
              schedule.
            </p>
          </div>
          <Switch
            checked={isAvailable}
            onCheckedChange={(checked) => statusMutation.mutate(checked)}
            disabled={statusMutation.isPending}
            aria-label="Toggle live availability"
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-[#1D4ED8]" />
              <CardTitle>Weekly Working Slots</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {slots.map((slot, index) => (
              <div
                key={slot.dayOfWeek}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] p-3"
              >
                <div className="flex items-center gap-3 min-w-[130px]">
                  <Switch
                    checked={slot.enabled}
                    onCheckedChange={(checked) => {
                      const next = [...slots];
                      next[index] = { ...slot, enabled: checked };
                      setSlots(next);
                    }}
                    aria-label={`Enable ${getDayLabel(slot.dayOfWeek)}`}
                  />
                  <span className="text-sm font-medium text-[#0F172A]">
                    {getDayLabel(slot.dayOfWeek)}
                  </span>
                </div>

                {slot.enabled ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="time"
                      value={slot.startTime}
                      onChange={(e) => {
                        const next = [...slots];
                        next[index] = { ...slot, startTime: e.target.value };
                        setSlots(next);
                      }}
                      className="h-9 w-28 font-mono text-xs"
                    />
                    <span className="text-xs text-[#64748B]">to</span>
                    <Input
                      type="time"
                      value={slot.endTime}
                      onChange={(e) => {
                        const next = [...slots];
                        next[index] = { ...slot, endTime: e.target.value };
                        setSlots(next);
                      }}
                      className="h-9 w-28 font-mono text-xs"
                    />
                  </div>
                ) : (
                  <span className="text-xs text-[#64748B]">Off Day</span>
                )}
              </div>
            ))}

            <Button
              type="button"
              onClick={saveSchedule}
              disabled={availabilityMutation.isPending}
              className="mt-2"
            >
              <Save className="h-4 w-4" />
              {availabilityMutation.isPending ? "Saving..." : "Save Weekly Slots"}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-6">
          <Card>
            <CardHeader>
              <CardTitle>Professional Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={profileForm.handleSubmit((vals) =>
                  profileMutation.mutate(vals),
                )}
                className="space-y-4"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="tp-name">Full Name</Label>
                    <Input id="tp-name" {...profileForm.register("name")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tp-phone">Phone</Label>
                    <Input id="tp-phone" {...profileForm.register("phone")} />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="tp-city">City</Label>
                    <Input id="tp-city" {...profileForm.register("city")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tp-area">Service Area</Label>
                    <Input
                      id="tp-area"
                      {...profileForm.register("serviceArea")}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="tp-exp">Experience (Years)</Label>
                    <Input
                      id="tp-exp"
                      type="number"
                      {...profileForm.register("experienceYears")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tp-rate">Hourly Rate (BDT)</Label>
                    <Input
                      id="tp-rate"
                      type="number"
                      {...profileForm.register("hourlyRate")}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tp-skills">Skills (comma separated)</Label>
                  <Input
                    id="tp-skills"
                    {...profileForm.register("skillsText")}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="tp-bio">Bio</Label>
                  <Textarea
                    id="tp-bio"
                    rows={3}
                    {...profileForm.register("bio")}
                  />
                </div>

                <Button type="submit" disabled={profileMutation.isPending}>
                  <Save className="h-4 w-4" />
                  {profileMutation.isPending ? "Saving..." : "Save Profile"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLockedDemo ? (
                <div className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Shared demo account passwords are protected on the live API.
                  </span>
                </div>
              ) : null}
              <form
                onSubmit={passwordForm.handleSubmit((vals) =>
                  passwordMutation.mutate(vals),
                )}
                className="space-y-3"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="tp-old">Current Password</Label>
                  <Input
                    id="tp-old"
                    type="password"
                    {...passwordForm.register("oldPassword")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tp-new">New Password</Label>
                  <Input
                    id="tp-new"
                    type="password"
                    {...passwordForm.register("newPassword")}
                  />
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  disabled={passwordMutation.isPending}
                >
                  <KeyRound className="h-4 w-4" />
                  Update Password
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
