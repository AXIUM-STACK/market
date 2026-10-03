"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mediaApi } from "@/lib/api/media";
import { merchantService } from "@/services/merchant.service";
import { mediaUploader, getHumanUploadErrorMessage } from "@/lib/media/uploader";
import type { UploadStatus } from "@/types/api.types";

export interface UploadShopImageVariables {
  file: File;
  role: "logo" | "cover";
}

export function useUploadShopImage(shopId?: string) {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState<number>(0);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async ({ file, role }: UploadShopImageVariables): Promise<{ url: string; role: string }> => {
      if (!shopId) {
        throw new Error("L'identifiant de la boutique est requis pour associer une image.");
      }

      setErrorMessage(null);
      setStatus("uploading");
      setProgress(0);

      try {
        // 1. Essai Upload direct vers ImageKit / provider actif
        const uploadedMedia = await mediaUploader.upload(file, {
          folder: "shops",
          onProgress: (pct) => setProgress(pct),
        });

        // 2. Association immédiate de l'image (logo ou couverture) à la boutique
        setStatus("saving");
        const result = await mediaApi.attachShopImage(shopId, {
          role,
          url: uploadedMedia.url,
          file_id: uploadedMedia.fileId,
        });

        setStatus("completed");
        return result;
      } catch (directErr) {
        console.warn("Upload direct cloud échoué ou non configuré, bascule vers endpoint FastAPI multipart:", directErr);
        // Fallback immédiat et garanti : POST /api/v1/merchant/shops/{shop_id}/images
        setStatus("uploading");
        const result = await merchantService.uploadShopImage(shopId, file, role);
        setStatus("completed");
        return result;
      }
    },
    onSuccess: () => {
      if (shopId) {
        queryClient.invalidateQueries({ queryKey: ["shop", shopId] });
        queryClient.invalidateQueries({ queryKey: ["merchant-shops"] });
        queryClient.invalidateQueries({ queryKey: ["shops"] });
      }
    },
    onError: (err: unknown) => {
      setStatus("error");
      const message = getHumanUploadErrorMessage(err);
      setErrorMessage(message);
    },
  });

  return {
    uploadImage: mutation.mutateAsync,
    isUploading: mutation.isPending,
    uploadError: errorMessage || (mutation.error ? getHumanUploadErrorMessage(mutation.error) : null),
    progress,
    status,
    resetStatus: () => {
      setStatus("idle");
      setProgress(0);
      setErrorMessage(null);
      mutation.reset();
    },
  };
}
