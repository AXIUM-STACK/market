"use client";

import { useQuery } from "@tanstack/react-query";
import { mediaApi } from "@/lib/api/media";
import type { MediaProvidersResponse } from "@/types/api.types";

export function useMediaProviders() {
  return useQuery<MediaProvidersResponse, Error>({
    queryKey: ["media-providers"],
    queryFn: () => mediaApi.getProviders(),
    staleTime: 1000 * 60 * 10, // 10 minutes
    retry: 1,
  });
}
