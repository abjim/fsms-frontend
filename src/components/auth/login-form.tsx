"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Shield,
  User,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { DEMO_ACCOUNTS, ROLE_DASHBOARD_HOME } from "@/lib/constants";
import { loginSchema } from "@/lib/validations";
import type { AuthSessionUser, UserRole } from "@/types/api";

type LoginValues = z.infer<typeof loginSchema>;

const ROLE_ICON: Record<UserRole, typeof Shield> = {
  ADMIN: Shield,
  CUSTOMER: User,
  TECHNICIAN: Wrench,
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState<UserRole | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const performLogin = async (values: LoginValues) => {
    try {
      const res = await apiFetch<{ user: AuthSessionUser }>("/auth/login", {
        method: "POST",
        body: values,
        isAuthRoute: true,
      });

      const user = res.data.user;
      queryClient.clear();
      toast.success(`Welcome back, ${user.name}`);

      const requestedRedirect = searchParams.get("redirect");
      const fallbackTarget = ROLE_DASHBOARD_HOME[user.role];
      const safeRedirect =
        requestedRedirect &&
        requestedRedirect.startsWith("/") &&
        !requestedRedirect.startsWith("//")
          ? requestedRedirect
          : fallbackTarget;

      router.replace(safeRedirect);
    } catch (err) {
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : "Unable to sign in. Please check your credentials.";
      toast.error(msg);
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    const preset = DEMO_ACCOUNTS.find((a) => a.role === role);
    if (!preset) return;
    setValue("email", preset.email);
    setDemoLoadingRole(role);
    try {
      const res = await apiFetch<{ user: AuthSessionUser }>("/auth/demo-login", {
        method: "POST",
        body: { role },
        isAuthRoute: true,
      });

      const user = res.data.user;
      queryClient.clear();
      toast.success(`Welcome back, ${user.name}`);

      const requestedRedirect = searchParams.get("redirect");
      const fallbackTarget = ROLE_DASHBOARD_HOME[user.role];
      const safeRedirect =
        requestedRedirect &&
        requestedRedirect.startsWith("/") &&
        !requestedRedirect.startsWith("//")
          ? requestedRedirect
          : fallbackTarget;

      router.replace(safeRedirect);
    } catch (err) {
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : "Unable to sign in with demo account. Please try again.";
      toast.error(msg);
    } finally {
      setDemoLoadingRole(null);
    }
  };

  const isBusy = isSubmitting || demoLoadingRole !== null;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          Sign in to FSMS
        </h1>
        <p className="text-sm text-[#525E70]">
          Enter your credentials or use a one-click demo account below to test
          role-based workflows.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(performLogin)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email Address</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="name@fsms.com"
                {...register("email")}
              />
              {errors.email ? (
                <p className="text-xs text-[#DC2626]">{errors.email.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  className="pr-10"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p className="text-xs text-[#DC2626]">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <Button type="submit" className="w-full" disabled={isBusy}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Sign In
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E4E2DC]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
            Quick Demo Login
          </span>
          <div className="h-px flex-1 bg-[#E4E2DC]" />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((preset) => {
            const Icon = ROLE_ICON[preset.role];
            const loadingThis = demoLoadingRole === preset.role;
            return (
              <div
                key={preset.role}
                className="flex flex-col justify-between rounded-xl border border-[#E4E2DC] bg-white p-3.5 shadow-2xs"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EFF6FF] text-[#1D4ED8]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-heading text-xs font-bold text-[#0F172A]">
                      {preset.role}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#525E70] truncate">
                    {preset.email}
                  </p>
                  <p className="text-[11px] leading-snug text-[#64748B]">
                    {preset.subtitle}
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant={preset.role === "ADMIN" ? "amber" : "outline"}
                  className="mt-3 w-full"
                  disabled={isBusy}
                  onClick={() => handleDemoLogin(preset.role)}
                >
                  {loadingThis ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Entering...
                    </>
                  ) : (
                    "Demo Login"
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-center text-sm text-[#525E70]">
        New to FSMS?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#1D4ED8] hover:underline"
        >
          Create a customer or technician account
        </Link>
      </p>
    </div>
  );
}
