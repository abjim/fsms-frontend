"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { ArrowRight, MapPin, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/empty-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import { formatCurrency } from "@/lib/utils";
import type { PaginationMeta, TechnicianProfile } from "@/types/api";

interface TechnicianDirectoryProps {
  technicians: TechnicianProfile[];
  meta?: PaginationMeta;
}

export function TechnicianDirectory({
  technicians,
  meta,
}: TechnicianDirectoryProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentQuery = searchParams.get("q") || "";
  const currentCity = searchParams.get("city") || "ALL";
  const currentAvailability = searchParams.get("isAvailable") || "ALL";
  const currentSort = searchParams.get("sortBy") || "avgRating";

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, val]) => {
        if (!val || val === "ALL") {
          next.delete(key);
        } else {
          next.set(key, val);
        }
      });
      if (!("page" in updates)) {
        next.set("page", "1");
      }
      const query = next.toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-xl border border-[#E4E2DC] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <SearchInput
          value={currentQuery}
          onChange={(val) => updateParams({ q: val || null })}
          placeholder="Search name, city or bio..."
          aria-label="Search technicians"
        />

        <Select
          value={currentCity}
          onValueChange={(val) => updateParams({ city: val })}
        >
          <SelectTrigger aria-label="Filter by city">
            <SelectValue placeholder="All Cities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Cities</SelectItem>
            <SelectItem value="Dhaka">Dhaka</SelectItem>
            <SelectItem value="Chattogram">Chattogram</SelectItem>
            <SelectItem value="Sylhet">Sylhet</SelectItem>
            <SelectItem value="Rajshahi">Rajshahi</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={currentAvailability}
          onValueChange={(val) => updateParams({ isAvailable: val })}
        >
          <SelectTrigger aria-label="Filter by availability">
            <SelectValue placeholder="All Availability" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Availability</SelectItem>
            <SelectItem value="true">Available Now</SelectItem>
            <SelectItem value="false">Currently Unavailable</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={currentSort}
          onValueChange={(val) => updateParams({ sortBy: val })}
        >
          <SelectTrigger aria-label="Sort technicians">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="avgRating">Highest Rated</SelectItem>
            <SelectItem value="experienceYears">Most Experienced</SelectItem>
            <SelectItem value="hourlyRate">Hourly Rate</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {technicians.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching technicians found"
          description="Try broadening your search keywords or resetting the city and availability filters."
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(pathname)}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {technicians.map((tech) => (
              <Card key={tech.id} className="flex flex-col justify-between">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-base font-semibold text-[#0F172A]">
                        {tech.user?.name || "Technician"}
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
                      "Certified field technician available for scheduled repairs and diagnostics."}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {tech.skills.length > 0 ? (
                      tech.skills.slice(0, 5).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-[#F1EFEA] px-2 py-0.5 text-xs font-medium text-[#334155]"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="rounded-md bg-[#F1EFEA] px-2 py-0.5 text-xs font-medium text-[#334155]">
                        Field Maintenance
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
                        ({tech.totalReviews})
                      </span>
                    </div>
                    <div className="text-right font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                      {tech.hourlyRate > 0
                        ? `${formatCurrency(tech.hourlyRate)}/hr`
                        : "Standard Rate"}
                    </div>
                  </div>
                </CardContent>
                <div className="flex items-center justify-between border-t border-[#E4E2DC] bg-[#FAF9F6] px-5 py-3 rounded-b-xl">
                  <span className="text-xs text-[#525E70] tabular-nums">
                    {tech.experienceYears} yrs exp
                  </span>
                  <Link
                    href={`/technicians/${tech.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    Profile & Slots
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E4E2DC]">
            <PaginationBar
              meta={meta}
              onPageChange={(nextPage) =>
                updateParams({ page: String(nextPage) })
              }
            />
          </div>
        </>
      )}
    </div>
  );
}
