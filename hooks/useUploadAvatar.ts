"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mediaApi } from "@/lib/api/media";
import { mediaUploader, getHumanUploadErrorMessage } from "@/lib/media/uploader";
import type { UploadStatus } from "@/types/api.types";

export function useUploadAvatar() {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState<number>(0);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (file: File): Promise<{ avatar_url: string }> => {
      setErrorMessage(null);
      setStatus("uploading");
      setProgress(0);

      // 1. Upload direct ImageKit / provider
      let avatarUrl = "";
      try {
        const uploadedMedia = await mediaUploader.upload(file, {
          folder: "avatars",
          onProgress: (pct) => setProgress(pct),
        });
        avatarUrl = uploadedMedia.url;
      } catch (uploadErr) {
        // En cas d'erreur de provider direct, basculer sur l'envoi multipart direct à FastAPI
        setStatus("saving");
        const fallbackRes = await mediaApi.updateAvatar(file);
        setStatus("completed");
        return fallbackRes;
      }

      // 2. Enregistrement de l'avatar sur le profil utilisateur
      setStatus("saving");
      const res = await mediaApi.updateAvatar({ avatar_url: avatarUrl });
      setStatus("completed");
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-me"] });
    },
    onError: (err: unknown) => {
      setStatus("error");
      const message = getHumanUploadErrorMessage(err);
      setErrorMessage(message);
    },
  });

  return {
    uploadAvatar: mutation.mutateAsync,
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
