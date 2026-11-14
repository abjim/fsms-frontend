import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CheckCircle2, CreditCard, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getFeaturedTechnicians } from "@/lib/server-api";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing & Billing",
  description:
    "Transparent hourly labor rates, itemized parts billing, and SSLCommerz online invoice settlement.",
};

async function LiveRateBenchmarks() {
  const { data } = await getFeaturedTechnicians();
  const rated = data.filter((t) => t.hourlyRate > 0);
  const minRate = rated.length
    ? Math.min(...rated.map((t) => t.hourlyRate))
    : 500;
  const maxRate = rated.length
    ? Math.max(...rated.map((t) => t.hourlyRate))
    : 600;

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Standard Diagnostics & Labor</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="font-heading text-3xl font-bold text-[#0F172A] tabular-nums">
            {formatCurrency(minRate)} - {formatCurrency(maxRate)}
            <span className="text-sm font-normal text-[#525E70]"> / hour</span>
          </p>
          <p className="text-sm text-[#525E70]">
            Calculated directly from the assigned technician&apos;s verified
            hourly rate and logged labor hours in the completion report.
          </p>
          <ul className="space-y-2 text-sm text-[#334155]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              <span>Minimum 0.5 hr billable increment</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              <span>No hidden dispatch surcharges</span>
            </li>
          </ul>
        </CardContent>
      </Card>

      <Card className="border-[#1D4ED8]/30 bg-white">
        <CardHeader>
          <CardTitle>Itemized Parts & Tax</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 font-heading text-2xl font-bold text-[#0F172A]">
            <ReceiptText className="h-6 w-6 text-[#1D4ED8]" />
            <span>Labor + Parts + Tax</span>
          </div>
          <p className="text-sm text-[#525E70]">
            Admins generate an itemized invoice only after the work order hits{" "}
            <span className="font-mono text-xs font-semibold">COMPLETED</span>{" "}
            and the technician files parts used.
          </p>
          <ul className="space-y-2 text-sm text-[#334155]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              <span>Unique INV-YYYYMMDD reference code</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              <span>Full link to technician service report</span>
            </li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>SSLCommerz Digital Settlement</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 font-heading text-2xl font-bold text-[#0F172A]">
            <CreditCard className="h-6 w-6 text-[#D97706]" />
            <span>BDT Gateway</span>
          </div>
          <p className="text-sm text-[#525E70]">
            Pay issued invoices online via SSLCommerz Sandbox/Live gateway with
            automatic transaction validation and instant receipt archival.
          </p>
          <Button asChild className="w-full">
            <Link href="/login">
              Sign In to Pay or Request
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
          Transparent Billing
        </p>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0F172A]">
          Clear hourly rates and post-completion invoicing
        </h1>
        <p className="text-sm leading-relaxed text-[#525E70]">
          Customers are never billed before work is completed. Review technician
          hourly rates upfront, inspect the service report, and settle securely
          via SSLCommerz.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        }
      >
        <LiveRateBenchmarks />
      </Suspense>
    </div>
  );
}
