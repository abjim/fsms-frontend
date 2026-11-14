import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  MapPin,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryIcon } from "@/components/shared/category-icon";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import {
  getFeaturedTechnicians,
  getPublicCategories,
} from "@/lib/server-api";
import { formatCurrency } from "@/lib/utils";

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  "hvac-ac-repair": "/images/service-hvac.jpg",
  "electrical-systems": "/images/service-electrical.jpg",
  "plumbing-drainage": "/images/service-plumbing.jpg",
  "appliance-maintenance": "/images/service-appliance.jpg",
};

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Log Service Request",
    status: "PENDING",
    detail:
      "Customers specify equipment issue, priority tier, site address, and preferred visit window.",
  },
  {
    step: "02",
    title: "Conflict-Free Dispatch",
    status: "ASSIGNED",
    detail:
      "Dispatchers validate technician working hours and prevent overlapping schedule slots.",
  },
  {
    step: "03",
    title: "Field Visit & Report",
    status: "COMPLETED",
    detail:
      "Technicians progress from En Route to In Progress and submit parts, findings, and labor hours.",
  },
  {
    step: "04",
    title: "Invoice & SSLCommerz",
    status: "PAID",
    detail:
      "Admins issue itemized invoices and customers pay securely online with instant verification.",
  },
];

export default async function HomePage() {
  const [categories, techniciansResult] = await Promise.all([
    getPublicCategories(),
    getFeaturedTechnicians(),
  ]);

  const technicians = techniciansResult.data;
  const totalTechnicians = techniciansResult.meta?.total ?? technicians.length;

  return (
    <div className="pb-16">
      <section className="border-b border-[#E4E2DC] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-18">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E4E2DC] bg-[#F8F7F4] px-3.5 py-1.5 text-xs font-medium text-[#334155]">
              <span className="h-2 w-2 rounded-full bg-[#15803D]" />
              <span>Active Dispatch Coverage · Sat to Thu, 09:00 to 18:00</span>
            </div>

            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl sm:leading-[1.1]">
              Field service dispatch built for accountability on every site visit.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
              Coordinate HVAC, electrical, plumbing, and commercial appliance
              repairs from initial request to technician assignment, completion
              reporting, and verified SSLCommerz billing.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg">
                <Link href="/login">
                  Launch Portal & Demo Login
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/services">Explore Technicians</Link>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[#E4E2DC] pt-6">
              <div>
                <p className="font-heading text-2xl font-bold text-[#0F172A] tabular-nums">
                  {categories.length || 4}
                </p>
                <p className="text-xs text-[#525E70]">Service Disciplines</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-[#0F172A] tabular-nums">
                  {totalTechnicians}
                </p>
                <p className="text-xs text-[#525E70]">Registered Technicians</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-[#0F172A]">
                  BDT
                </p>
                <p className="text-xs text-[#525E70]">SSLCommerz Checkout</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#E4E2DC] bg-[#0F172A] shadow-lg">
              <div className="relative aspect-[16/11] w-full">
                <Image
                  src="/images/hero-field-ops.jpg"
                  alt="Field technicians inspecting commercial rooftop HVAC equipment"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/20 to-transparent" />
              </div>

              <div className="grid gap-3 border-t border-[#1E293B] bg-[#0F172A] p-5 text-white sm:grid-cols-3">
                <div className="rounded-lg bg-[#1E293B]/90 p-3">
                  <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                    <CalendarClock className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <span>Overlap Check</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold">
                    Conflict-Free Slots
                  </p>
                </div>
                <div className="rounded-lg bg-[#1E293B]/90 p-3">
                  <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                    <ClipboardCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
                    <span>Service Report</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold">
                    Parts & Labor Audit
                  </p>
                </div>
                <div className="rounded-lg bg-[#1E293B]/90 p-3">
                  <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                    <CreditCard className="h-3.5 w-3.5 text-[#22C55E]" />
                    <span>Gateway</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold">
                    Verified Billing
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Active Trades
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Specialized Field Categories
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/services">
              View All Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const imgSrc =
              CATEGORY_IMAGE_MAP[category.slug] || "/images/field-engineering.jpg";
            return (
              <Card
                key={category.id}
                className="overflow-hidden transition-shadow hover:shadow-md flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full bg-[#EFECE5]">
                  <Image
                    src={imgSrc}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <CardContent className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                        <CategoryIcon icon={category.icon} className="h-4 w-4" />
                      </span>
                      <h3 className="font-heading text-base font-semibold text-[#0F172A]">
                        {category.name}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#525E70]">
                      {category.description ||
                        "Certified technicians equipped for residential and commercial site support."}
                    </p>
                  </div>
                  <Link
                    href={`/services?q=${encodeURIComponent(category.name.split(" ")[0])}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    Find specialists
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E4E2DC] bg-white p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D97706]">
              Operational Workflow
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              One continuous lifecycle from dispatch to payment
            </h2>
            <p className="mt-2 text-sm text-[#525E70]">
              Every job transition is recorded with schedule checks, completion
              notes, and itemized billing.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#525E70]">
                    STEP {item.step}
                  </span>
                  <span className="rounded-md border border-[#D6D3CB] bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-[#0F172A]">
                    {item.status}
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-base font-semibold text-[#0F172A]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#525E70]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
              Verified Roster
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Top-Rated Field Technicians
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/services">
              Browse Full Directory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {technicians.slice(0, 3).map((tech) => (
            <Card key={tech.id} className="flex flex-col justify-between">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-base font-semibold text-[#0F172A]">
                      {tech.user?.name || "Certified Technician"}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#525E70]">
                      <MapPin className="h-3.5 w-3.5 text-[#D97706]" />
                      {tech.city}
                      {tech.serviceArea ? ` · ${tech.serviceArea}` : ""}
                    </p>
                  </div>
                  <AvailabilityBadge isAvailable={tech.isAvailable} />
                </div>

                <p className="text-sm leading-relaxed text-[#475569] line-clamp-2">
                  {tech.bio ||
                    "Experienced field specialist available for scheduled maintenance and emergency troubleshooting."}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {tech.skills.length > 0 ? (
                    tech.skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-[#F1EFEA] px-2 py-0.5 text-xs font-medium text-[#334155]"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-md bg-[#F1EFEA] px-2 py-0.5 text-xs font-medium text-[#334155]">
                      General Field Maintenance
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-[#E4E2DC] pt-3.5 text-sm">
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="font-semibold text-[#0F172A]">
                      {tech.avgRating.toFixed(1)}
                    </span>
                    <span className="text-xs text-[#64748B]">
                      ({tech.totalReviews} reviews)
                    </span>
                  </div>
                  <div className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                    {tech.hourlyRate > 0
                      ? `${formatCurrency(tech.hourlyRate)}/hr`
                      : "Standard Rate"}
                  </div>
                </div>
              </CardContent>
              <div className="border-t border-[#E4E2DC] bg-[#FAF9F6] px-5 py-3 rounded-b-xl">
                <Link
                  href={`/technicians/${tech.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
                >
                  View schedule & reviews
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-2xl border border-[#E4E2DC] bg-[#0F172A] p-7 text-white lg:grid-cols-12 lg:items-center lg:p-10">
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#1E293B] px-3 py-1 text-xs font-medium text-[#FDE68A]">
              <Users className="h-3.5 w-3.5" />
              <span>Three Role-Isolated Consoles</span>
            </div>
            <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
              Test Customer, Technician, and Admin workflows right away.
            </h2>
            <p className="text-sm leading-relaxed text-[#CBD5E1] max-w-xl">
              Use the One-Click Demo Login on the sign-in page to explore live
              service tickets, conflict-checked technician dispatching, service
              reports, and SSLCommerz payments.
            </p>
            <ul className="grid gap-2 text-sm text-[#E2E8F0] sm:grid-cols-2 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                <span>Customer Ticket Wizard & Tracking</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                <span>Technician Slot Scheduler & Reports</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                <span>Admin Dispatch & Overlap Protection</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#F59E0B]" />
                <span>Audit Trail & Role-Based Middleware</span>
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <Button asChild size="lg" variant="amber">
              <Link href="/login">
                Open Demo Login
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-[#334155] bg-[#1E293B] text-white hover:bg-[#334155] hover:text-white"
            >
              <Link href="/register">Register Account</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
