"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { mediaApi } from "@/lib/api/media";
import { merchantService } from "@/services/merchant.service";
import { mediaUploader, getHumanUploadErrorMessage } from "@/lib/media/uploader";
import type { ProductImage, UploadStatus } from "@/types/api.types";

export interface UploadProductImageVariables {
  file: File;
  altText?: string;
  sortOrder?: number;
  onProgress?: (progress: number) => void;
  onStatusChange?: (status: UploadStatus) => void;
}

export function useUploadProductImage(productId?: string) {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState<number>(0);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Mutation pour upload + association
  const uploadMutation = useMutation({
    mutationFn: async ({ file, altText, sortOrder = 0, onProgress, onStatusChange }: UploadProductImageVariables): Promise<ProductImage> => {
      if (!productId) {
        throw new Error("L'identifiant du produit est requis pour associer une image.");
      }

      setErrorMessage(null);
      setStatus("uploading");
      onStatusChange?.("uploading");
      setProgress(0);
      onProgress?.(0);

      try {
        // 1. Essai Upload direct vers ImageKit / provider configuré
        const uploadedMedia = await mediaUploader.upload(file, {
          folder: "products",
          onProgress: (pct) => {
            setProgress(pct);
            onProgress?.(pct);
          },
        });

        // 2. Association immédiate de l'image ImageKit au produit dans PostgreSQL via FastAPI
        setStatus("saving");
        onStatusChange?.("saving");
        const attachedImage = await mediaApi.attachProductImage(productId, {
          url: uploadedMedia.url,
          file_id: uploadedMedia.fileId,
          imagekit_file_id: uploadedMedia.fileId,
          file_name: uploadedMedia.fileName,
          width: uploadedMedia.width,
          height: uploadedMedia.height,
          alt_text: altText || null,
          sort_order: sortOrder,
        });

        setStatus("completed");
        onStatusChange?.("completed");
        setProgress(100);
        onProgress?.(100);
        return attachedImage;
      } catch (directErr) {
        console.warn("Upload direct cloud échoué ou non configuré, bascule vers endpoint FastAPI multipart:", directErr);
        // Fallback immédiat et garanti : POST /api/v1/merchant/products/{product_id}/images
        setStatus("uploading");
        onStatusChange?.("uploading");
        const attachedImage = await merchantService.addProductImage(productId, file, {
          alt_text: altText,
          sort_order: sortOrder,
        });
        setStatus("completed");
        onStatusChange?.("completed");
        setProgress(100);
        onProgress?.(100);
        return attachedImage;
      }
    },
    onSuccess: (data) => {
      if (productId) {
        queryClient.invalidateQueries({ queryKey: ["product", productId] });
        queryClient.invalidateQueries({ queryKey: ["merchant-products"] });
      }
    },
    onError: (err: unknown) => {
      setStatus("error");
      const message = getHumanUploadErrorMessage(err);
      setErrorMessage(message);
    },
  });

  // Mutation pour suppression d'image
  const deleteMutation = useMutation({
    mutationFn: async (imageId: string) => {
      if (!productId) {
        throw new Error("Identifiant du produit manquant pour la suppression.");
      }
      return mediaApi.deleteProductImage(productId, imageId);
    },
    onSuccess: () => {
      if (productId) {
        queryClient.invalidateQueries({ queryKey: ["product", productId] });
        queryClient.invalidateQueries({ queryKey: ["merchant-products"] });
      }
    },
    onError: (err: unknown) => {
      setErrorMessage(getHumanUploadErrorMessage(err));
    },
  });

  return {
    uploadImage: uploadMutation.mutateAsync,
    isUploading: uploadMutation.isPending,
    uploadError: errorMessage || (uploadMutation.error ? getHumanUploadErrorMessage(uploadMutation.error) : null),
    progress,
    status,
    resetStatus: () => {
      setStatus("idle");
      setProgress(0);
      setErrorMessage(null);
      uploadMutation.reset();
    },

    // Suppression
    deleteImage: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error ? getHumanUploadErrorMessage(deleteMutation.error) : null,
  };
}
