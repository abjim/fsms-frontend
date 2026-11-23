"use client";

import { useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Info, KeyRound, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { useAuthUser } from "@/hooks/use-auth-user";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { LOCKED_DEMO_EMAILS } from "@/lib/constants";
import { changePasswordSchema, updateProfileSchema } from "@/lib/validations";
import type { User } from "@/types/api";

type ProfileInput = z.input<typeof updateProfileSchema>;
type ProfileOutput = z.output<typeof updateProfileSchema>;
type PasswordValues = z.infer<typeof changePasswordSchema>;

export function CustomerProfileView() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useAuthUser();

  const profileForm = useForm<ProfileInput, unknown, ProfileOutput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: "", phone: "", address: "" },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { oldPassword: "", newPassword: "" },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name,
        phone: user.phone ?? "",
        address: user.address ?? "",
      });
    }
  }, [user, profileForm]);

  const updateMutation = useMutation({
    mutationFn: (values: ProfileOutput) =>
      apiFetch<User>("/users/me", {
        method: "PATCH",
        body: {
          name: values.name,
          phone: values.phone || undefined,
          address: values.address || undefined,
        },
      }),
    onSuccess: () => {
      toast.success("Profile details updated");
      queryClient.invalidateQueries({ queryKey: ["auth", "session"] });
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Failed to update profile",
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
      toast.success("Password changed successfully");
      passwordForm.reset();
    },
    onError: (err) => {
      toast.error(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to change password",
      );
    },
  });

  if (isLoading || !user) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  const isLockedDemo = LOCKED_DEMO_EMAILS.includes(user.email.toLowerCase());

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile & Security"
        description="Manage your contact phone, default service address, and account password."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={profileForm.handleSubmit((vals) =>
                updateMutation.mutate(vals),
              )}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="prof-email">Account Email</Label>
                <Input id="prof-email" value={user.email} disabled />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-name">Full Name</Label>
                <Input id="prof-name" {...profileForm.register("name")} />
                {profileForm.formState.errors.name ? (
                  <p className="text-xs text-[#DC2626]">
                    {profileForm.formState.errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-phone">Phone Number</Label>
                <Input
                  id="prof-phone"
                  placeholder="017XXXXXXXX"
                  {...profileForm.register("phone")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prof-address">Default Service Address</Label>
                <Input
                  id="prof-address"
                  placeholder="Road 11, Banani, Dhaka"
                  {...profileForm.register("address")}
                />
              </div>

              <Button type="submit" disabled={updateMutation.isPending}>
                <Save className="h-4 w-4" />
                {updateMutation.isPending ? "Saving..." : "Save Profile"}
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
              <div className="flex items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Shared demo accounts lock password changes on the live
                  server. Register a new account to test password updates.
                </span>
              </div>
            ) : null}

            <form
              onSubmit={passwordForm.handleSubmit((vals) =>
                passwordMutation.mutate(vals),
              )}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="old-pw">Current Password</Label>
                <Input
                  id="old-pw"
                  type="password"
                  {...passwordForm.register("oldPassword")}
                />
                {passwordForm.formState.errors.oldPassword ? (
                  <p className="text-xs text-[#DC2626]">
                    {passwordForm.formState.errors.oldPassword.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new-pw">New Password</Label>
                <Input
                  id="new-pw"
                  type="password"
                  {...passwordForm.register("newPassword")}
                />
                {passwordForm.formState.errors.newPassword ? (
                  <p className="text-xs text-[#DC2626]">
                    {passwordForm.formState.errors.newPassword.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="outline"
                disabled={passwordMutation.isPending}
              >
                <KeyRound className="h-4 w-4" />
                {passwordMutation.isPending ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
