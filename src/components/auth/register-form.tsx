"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, User, UserPlus, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, ApiRequestError } from "@/lib/api-client";
import { registerSchema } from "@/lib/validations";
import { cn } from "@/lib/utils";

type RegisterFormInput = z.input<typeof registerSchema>;
type RegisterFormOutput = z.output<typeof registerSchema>;

export function RegisterForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput, unknown, RegisterFormOutput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: "CUSTOMER",
      name: "",
      email: "",
      password: "",
      phone: "",
      address: "",
      city: "Dhaka",
      serviceArea: "",
      skillsText: "",
      experienceYears: 1,
      hourlyRate: 500,
      bio: "",
    },
  });

  const selectedRole = useWatch({ control, name: "role" });

  const onSubmit = async (values: RegisterFormOutput) => {
    const skills = values.skillsText
      ? values.skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const payload =
      values.role === "TECHNICIAN"
        ? {
            name: values.name,
            email: values.email,
            password: values.password,
            phone: values.phone || undefined,
            address: values.address || undefined,
            role: "TECHNICIAN" as const,
            city: values.city || "Dhaka",
            serviceArea: values.serviceArea || undefined,
            bio: values.bio || undefined,
            skills,
            experienceYears: values.experienceYears ?? 0,
            hourlyRate: values.hourlyRate ?? 0,
          }
        : {
            name: values.name,
            email: values.email,
            password: values.password,
            phone: values.phone || undefined,
            address: values.address || undefined,
            role: "CUSTOMER" as const,
          };

    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: payload,
        isAuthRoute: true,
      });
      toast.success("Account registered successfully. Please sign in.");
      router.push("/login");
    } catch (err) {
      const msg =
        err instanceof ApiRequestError
          ? err.message
          : "Registration failed. Please check your details.";
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          Create your FSMS account
        </h1>
        <p className="text-sm text-[#525E70]">
          Register as a Customer to submit service requests, or join as a Field
          Technician.
        </p>
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label>Account Role</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setValue("role", "CUSTOMER")}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer",
                    selectedRole === "CUSTOMER"
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                      : "border-[#D6D3CB] bg-white text-[#334155] hover:bg-[#F8F7F4]",
                  )}
                >
                  <User className="h-4 w-4 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">Customer</p>
                    <p className="text-[11px] opacity-80">Book & pay repairs</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setValue("role", "TECHNICIAN")}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer",
                    selectedRole === "TECHNICIAN"
                      ? "border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]"
                      : "border-[#D6D3CB] bg-white text-[#334155] hover:bg-[#F8F7F4]",
                  )}
                >
                  <Wrench className="h-4 w-4 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">Technician</p>
                    <p className="text-[11px] opacity-80">
                      Execute work orders
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">Full Name</Label>
                <Input
                  id="reg-name"
                  placeholder="e.g. Sabbir Ahmed"
                  {...register("name")}
                />
                {errors.name ? (
                  <p className="text-xs text-[#DC2626]">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email Address</Label>
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="you@example.com"
                  {...register("email")}
                />
                {errors.email ? (
                  <p className="text-xs text-[#DC2626]">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reg-password">Password</Label>
                <Input
                  id="reg-password"
                  type="password"
                  placeholder="At least 6 characters"
                  {...register("password")}
                />
                {errors.password ? (
                  <p className="text-xs text-[#DC2626]">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-phone">Phone Number</Label>
                <Input
                  id="reg-phone"
                  placeholder="017XXXXXXXX"
                  {...register("phone")}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-address">Address</Label>
              <Input
                id="reg-address"
                placeholder="Street, sector or neighborhood"
                {...register("address")}
              />
            </div>

            {selectedRole === "TECHNICIAN" ? (
              <div className="space-y-4 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  Technician Profile Details
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-city">Primary City</Label>
                    <Input
                      id="reg-city"
                      placeholder="Dhaka"
                      {...register("city")}
                    />
                    {errors.city ? (
                      <p className="text-xs text-[#DC2626]">
                        {errors.city.message}
                      </p>
                    ) : null}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-area">Service Area</Label>
                    <Input
                      id="reg-area"
                      placeholder="Mirpur, Banani, Gulshan"
                      {...register("serviceArea")}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-exp">Experience (Years)</Label>
                    <Input
                      id="reg-exp"
                      type="number"
                      min={0}
                      {...register("experienceYears")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-rate">Hourly Rate (BDT)</Label>
                    <Input
                      id="reg-rate"
                      type="number"
                      min={0}
                      {...register("hourlyRate")}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-skills">
                    Skills (comma separated)
                  </Label>
                  <Input
                    id="reg-skills"
                    placeholder="HVAC, AC Repair, Electrical Wiring"
                    {...register("skillsText")}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-bio">Short Bio</Label>
                  <Textarea
                    id="reg-bio"
                    rows={3}
                    placeholder="Summarize your certifications and repair experience..."
                    {...register("bio")}
                  />
                </div>
              </div>
            ) : null}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Create {selectedRole === "TECHNICIAN" ? "Technician" : "Customer"}{" "}
                  Account
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-sm text-[#525E70]">
        Already registered?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#1D4ED8] hover:underline"
        >
          Sign in instead
        </Link>
      </p>
    </div>
  );
}
