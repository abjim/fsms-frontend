import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarClock,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import { WORK_WEEK_ORDER } from "@/lib/constants";
import {
  fetchTechnicianById,
  fetchTechnicianReviews,
} from "@/lib/server-api";
import { formatCurrency, formatDate, getDayLabel } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Technician Profile",
  description:
    "View technician certifications, hourly billing rate, weekly working slots, and verified customer reviews.",
};

async function TechnicianProfileContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const resolvedSearch = await searchParams;
  const reviewPage = Math.max(
    1,
    Number(
      typeof resolvedSearch.reviewPage === "string"
        ? resolvedSearch.reviewPage
        : "1",
    ) || 1,
  );

  const [technician, reviewsResult] = await Promise.all([
    fetchTechnicianById(id),
    fetchTechnicianReviews(id, reviewPage),
  ]);

  if (!technician) {
    notFound();
  }

  const slotsByDay = new Map(
    (technician.availabilities ?? []).map((slot) => [slot.dayOfWeek, slot]),
  );

  return (
    <div className="space-y-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Services & Technicians
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="font-heading text-2xl font-bold text-[#0F172A] sm:text-3xl">
                    {technician.user?.name || "Field Technician"}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-[#525E70]">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#D97706]" />
                      {technician.city}
                      {technician.serviceArea
                        ? ` (${technician.serviceArea})`
                        : ""}
                    </span>
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <Briefcase className="h-4 w-4 text-[#1D4ED8]" />
                      {technician.experienceYears} years experience
                    </span>
                    {technician.user?.phone ? (
                      <span className="flex items-center gap-1.5 tabular-nums">
                        <Phone className="h-4 w-4 text-[#64748B]" />
                        {technician.user.phone}
                      </span>
                    ) : null}
                  </div>
                </div>
                <AvailabilityBadge isAvailable={technician.isAvailable} />
              </div>

              <p className="text-sm leading-relaxed text-[#334155]">
                {technician.bio ||
                  "Certified field specialist delivering scheduled equipment maintenance, diagnostics, and on-site repairs."}
              </p>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
                  Technical Skills
                </p>
                <div className="flex flex-wrap gap-2">
                  {technician.skills.length > 0 ? (
                    technician.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] px-3 py-1 text-xs font-medium text-[#0F172A]"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] px-3 py-1 text-xs font-medium text-[#0F172A]">
                      General Field Maintenance
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                Customer Reviews ({technician.totalReviews})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {reviewsResult.data.length === 0 ? (
                <p className="text-sm text-[#525E70]">
                  No reviews recorded yet for this technician.
                </p>
              ) : (
                <div className="divide-y divide-[#E4E2DC]">
                  {reviewsResult.data.map((review) => (
                    <div key={review.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {review.customer?.name || "Verified Customer"}
                        </span>
                        <span className="text-xs text-[#64748B]">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-3.5 w-3.5 ${
                              idx < review.rating
                                ? "fill-[#F59E0B] text-[#F59E0B]"
                                : "text-[#CBD5E1]"
                            }`}
                          />
                        ))}
                      </div>
                      {review.comment ? (
                        <p className="mt-2 text-sm text-[#475569]">
                          {review.comment}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}

              {reviewsResult.meta && reviewsResult.meta.totalPage > 1 ? (
                <div className="flex items-center justify-between border-t border-[#E4E2DC] pt-4 text-xs">
                  <span className="text-[#525E70]">
                    Page {reviewsResult.meta.page} of{" "}
                    {reviewsResult.meta.totalPage}
                  </span>
                  <div className="flex gap-2">
                    {reviewPage > 1 ? (
                      <Button asChild variant="outline" size="sm">
                        <Link
                          href={`/technicians/${id}?reviewPage=${reviewPage - 1}`}
                        >
                          Previous
                        </Link>
                      </Button>
                    ) : null}
                    {reviewPage < reviewsResult.meta.totalPage ? (
                      <Button asChild variant="outline" size="sm">
                        <Link
                          href={`/technicians/${id}?reviewPage=${reviewPage + 1}`}
                        >
                          Next
                        </Link>
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <Card>
            <CardContent className="p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E4E2DC] pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-[#525E70]">
                    Standard Labor Rate
                  </p>
                  <p className="mt-1 font-heading text-2xl font-bold text-[#0F172A] tabular-nums">
                    {technician.hourlyRate > 0
                      ? `${formatCurrency(technician.hourlyRate)}/hr`
                      : "Quote Based"}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center justify-end gap-1 text-base font-bold text-[#0F172A] tabular-nums">
                    <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                    {technician.avgRating.toFixed(1)}
                  </div>
                  <p className="text-xs text-[#64748B]">
                    {technician.totalReviews} reviews
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#525E70]">
                  <CalendarClock className="h-4 w-4 text-[#1D4ED8]" />
                  <span>Weekly Working Hours</span>
                </div>
                <div className="space-y-1.5 text-sm">
                  {WORK_WEEK_ORDER.map((day) => {
                    const slot = slotsByDay.get(day);
                    return (
                      <div
                        key={day}
                        className="flex items-center justify-between rounded-md bg-[#F8F7F4] px-3 py-1.5"
                      >
                        <span className="font-medium text-[#334155]">
                          {getDayLabel(day)}
                        </span>
                        <span className="font-mono text-xs text-[#0F172A] tabular-nums">
                          {slot ? `${slot.startTime} - ${slot.endTime}` : "Off"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <Button asChild className="w-full" size="lg">
                <Link href="/dashboard/requests/new">
                  Request Service Visit
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function TechnicianProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <Skeleton className="h-6 w-48" />
            <div className="grid gap-8 lg:grid-cols-12">
              <Skeleton className="h-96 lg:col-span-8 rounded-xl" />
              <Skeleton className="h-96 lg:col-span-4 rounded-xl" />
            </div>
          </div>
        }
      >
        <TechnicianProfileContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
