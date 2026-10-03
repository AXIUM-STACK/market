"use client";

import { useQuery } from "@tanstack/react-query";
import { mediaApi } from "@/lib/api/media";
import type { ImageKitAuthResponse } from "@/types/api.types";

export function useImageKitAuth(enabled: boolean = false) {
  return useQuery<ImageKitAuthResponse, Error>({
    queryKey: ["imagekit-auth"],
    queryFn: () => mediaApi.getImageKitAuth(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
    enabled,
  });
}
