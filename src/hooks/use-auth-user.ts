"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { User } from "@/types/api";

export function useAuthUser() {
  return useQuery({
    queryKey: ["auth", "session"],
    queryFn: async () => {
      const res = await apiFetch<User>("/auth/session", { isAuthRoute: true });
      return res.data;
    },
  });
}
