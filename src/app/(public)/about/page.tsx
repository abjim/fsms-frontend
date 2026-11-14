import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardList, ShieldAlert, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About FSMS",
  description:
    "How our Field Service Management System coordinates dispatchers, field technicians, and transparent customer billing.",
};

const PILLARS = [
  {
    icon: ClipboardList,
    title: "Structured Service Intake",
    body: "Customers log exact equipment faults, urgency levels, site coordinates, and preferred time windows so dispatchers have complete context before assignment.",
  },
  {
    icon: ShieldAlert,
    title: "Schedule Overlap Protection",
    body: "Work orders validate each technician's Saturday to Thursday roster and block conflicting time ranges inside atomic database transactions.",
  },
  {
    icon: Wrench,
    title: "Verified Completion Reports",
    body: "Every completed visit includes root cause findings, work performed, parts consumed, and billable labor hours before an invoice is issued.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="space-y-5 lg:col-span-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
            About Operations
          </p>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Built to eliminate dispatch guesswork and unverified repair bills.
          </h1>
          <p className="text-base leading-relaxed text-[#475569]">
            Field Service Management System (FSMS) connects property managers,
            homeowners, certified technicians, and dispatch admins on a single
            operational workflow. Every status change, parts list, invoice, and
            SSLCommerz settlement is recorded cleanly.
          </p>
          <div className="space-y-2 text-sm text-[#334155]">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              <span>Coverage across Gulshan, Banani, Dhanmondi, Mirpur, and Uttara</span>
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              <span>Role-isolated dashboards for Customer, Technician, and Admin</span>
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              <span>Full audit trail on assignments, status changes, and payments</span>
            </p>
          </div>
          <div className="pt-2">
            <Button asChild>
              <Link href="/services">
                Browse Active Technicians
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E4E2DC] bg-white">
            <Image
              src="/images/field-engineering.jpg"
              alt="Field maintenance engineers inspecting equipment"
              fill
              sizes="(max-width: 1024px) 100vw, 25vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E4E2DC] bg-white">
            <Image
              src="/images/electrical-diagnostics.jpg"
              alt="Digital multimeter reading voltage diagnostics"
              fill
              sizes="(max-width: 1024px) 100vw, 25vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {PILLARS.map((item) => (
          <Card key={item.title}>
            <CardContent className="p-6 space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                <item.icon className="h-5 w-5" />
              </div>
              <h2 className="font-heading text-lg font-semibold text-[#0F172A]">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-[#525E70]">
                {item.body}
              </p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
