import { cacheLife } from "next/cache";
import { BACKEND_BASE_URL } from "@/lib/server-env";
import type {
  ApiResponse,
  PaginationMeta,
  Review,
  ServiceCategory,
  TechnicianProfile,
} from "@/types/api";

export async function getPublicCategories(): Promise<ServiceCategory[]> {
  "use cache";
  cacheLife("minutes");
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/v1/categories`, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const payload = (await res.json()) as ApiResponse<ServiceCategory[]>;
    return payload.data ?? [];
  } catch {
    return [];
  }
}

export async function getFeaturedTechnicians(): Promise<{
  data: TechnicianProfile[];
  meta?: PaginationMeta;
}> {
  "use cache";
  cacheLife("minutes");
  try {
    const res = await fetch(
      `${BACKEND_BASE_URL}/api/v1/technicians?limit=4&sortBy=avgRating&sortOrder=desc`,
      { headers: { Accept: "application/json" } },
    );
    if (!res.ok) return { data: [] };
    const payload = (await res.json()) as ApiResponse<TechnicianProfile[]>;
    return { data: payload.data ?? [], meta: payload.meta };
  } catch {
    return { data: [] };
  }
}

export async function fetchPublicTechnicians(params: {
  q?: string;
  city?: string;
  skill?: string;
  isAvailable?: string;
  sortBy?: string;
  sortOrder?: string;
  page?: string;
  limit?: string;
}): Promise<{ data: TechnicianProfile[]; meta?: PaginationMeta }> {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.city) qs.set("city", params.city);
  if (params.skill) qs.set("skill", params.skill);
  if (params.isAvailable) qs.set("isAvailable", params.isAvailable);
  if (params.sortBy) qs.set("sortBy", params.sortBy);
  if (params.sortOrder) qs.set("sortOrder", params.sortOrder);
  qs.set("page", params.page || "1");
  qs.set("limit", params.limit || "9");

  try {
    const res = await fetch(
      `${BACKEND_BASE_URL}/api/v1/technicians?${qs.toString()}`,
      { cache: "no-store" },
    );
    if (!res.ok) return { data: [] };
    const payload = (await res.json()) as ApiResponse<TechnicianProfile[]>;
    return { data: payload.data ?? [], meta: payload.meta };
  } catch {
    return { data: [] };
  }
}

export async function fetchTechnicianById(
  id: string,
): Promise<TechnicianProfile | null> {
  try {
    const res = await fetch(`${BACKEND_BASE_URL}/api/v1/technicians/${id}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as ApiResponse<TechnicianProfile>;
    return payload.data ?? null;
  } catch {
    return null;
  }
}

export async function fetchTechnicianReviews(
  technicianId: string,
  page = 1,
): Promise<{ data: Review[]; meta?: PaginationMeta }> {
  try {
    const res = await fetch(
      `${BACKEND_BASE_URL}/api/v1/reviews/technician/${technicianId}?page=${page}&limit=6`,
      { cache: "no-store" },
    );
    if (!res.ok) return { data: [] };
    const payload = (await res.json()) as ApiResponse<Review[]>;
    return { data: payload.data ?? [], meta: payload.meta };
  } catch {
    return { data: [] };
  }
}
