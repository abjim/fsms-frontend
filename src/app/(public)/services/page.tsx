import type { Metadata } from "next";
import { Suspense } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryIcon } from "@/components/shared/category-icon";
import { TechnicianDirectory } from "@/components/public/technician-directory";
import {
  fetchPublicTechnicians,
  getPublicCategories,
} from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Services & Technicians",
  description:
    "Browse active service categories and filter certified field technicians by city, availability, and rating.",
};

async function CategoriesOverview() {
  const categories = await getPublicCategories();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {categories.map((cat) => (
        <Card key={cat.id}>
          <CardContent className="p-4 flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
              <CategoryIcon icon={cat.icon} className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
                {cat.name}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#525E70]">
                {cat.description || "Verified maintenance discipline"}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function TechnicianDirectoryLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const pickStr = (val: string | string[] | undefined) =>
    typeof val === "string" ? val : undefined;

  const result = await fetchPublicTechnicians({
    q: pickStr(resolved.q),
    city: pickStr(resolved.city),
    skill: pickStr(resolved.skill),
    isAvailable: pickStr(resolved.isAvailable),
    sortBy: pickStr(resolved.sortBy) || "avgRating",
    sortOrder: pickStr(resolved.sortOrder) || "desc",
    page: pickStr(resolved.page) || "1",
    limit: "9",
  });

  return (
    <TechnicianDirectory technicians={result.data} meta={result.meta} />
  );
}

function DirectorySkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-16 w-full rounded-xl" />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-56 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
          Service Catalog & Field Roster
        </p>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-[#0F172A]">
          Service Disciplines & Technicians
        </h1>
        <p className="max-w-2xl text-sm text-[#525E70]">
          Explore all active maintenance categories and filter verified
          technicians by location, live availability, and customer rating.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        }
      >
        <CategoriesOverview />
      </Suspense>

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-semibold text-[#0F172A]">
          Verified Technicians
        </h2>
        <Suspense fallback={<DirectorySkeleton />}>
          <TechnicianDirectoryLoader searchParams={searchParams} />
        </Suspense>
      </section>
    </div>
  );
}
