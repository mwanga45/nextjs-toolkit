"use client";

import { useQuery } from "@tanstack/react-query";
import { getCurrentUser } from "@/features/auth/api/auth-api";

/** Fetches the full profile from GET /me (the JWT only carries a few claims). */
export function useUser() {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: async () => {
      const result = await getCurrentUser();
      if (!result.success || !result.data) throw new Error(result.message);
      return result.data;
    },
  });
}
