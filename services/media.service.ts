/**
 * services/media.service.ts
 *
 * Service pour la gestion des médias et uploads (/api/v1/media).
 */

import { apiClient } from "@/services/api";
import type {
  CloudinaryAuthResponse,
  ImageKitAuthResponse,
  MediaFolder,
  MediaProvider,
  MediaProvidersResponse,
  PresignedUploadRequest,
  PresignedUploadResponse,
} from "@/types/api.types";

export const mediaService = {
  /**
   * Fournisseurs de médias configurés et actif par défaut
   * GET /api/v1/media/providers
   */
  async getProviders(): Promise<MediaProvidersResponse> {
    return apiClient.getAuth<MediaProvidersResponse>("/media/providers");
  },

  /**
   * Upload direct d'un fichier image (JPEG, PNG, WEBP, max 5 MB)
   * POST /api/v1/media/upload
   */
  async uploadFile(
    file: File,
    folder: MediaFolder = "uploads",
    provider: MediaProvider = "imagekit"
  ): Promise<{ url: string; file_id: string; provider: string }> {
    const formData = new FormData();
    formData.append("file", file);

    const query = new URLSearchParams({
      folder,
      provider: provider || "imagekit",
    }).toString();

    return apiClient.postMultipartAuth<{ url: string; file_id: string; provider: string }>(
      `/media/upload?${query}`,
      formData
    );
  },

  /**
   * Obtention d'une URL pré-signée pour upload S3 direct
   * POST /api/v1/media/presign-upload
   */
  async presignUpload(data: PresignedUploadRequest): Promise<PresignedUploadResponse> {
    return apiClient.postAuth<PresignedUploadResponse>("/media/presign-upload", data);
  },

  /**
   * Paramètres d'authentification pour upload direct ImageKit
   * GET /api/v1/media/imagekit-auth
   */
  async getImageKitAuth(): Promise<ImageKitAuthResponse> {
    return apiClient.getAuth<ImageKitAuthResponse>("/media/imagekit-auth");
  },

  /**
   * Paramètres d'authentification pour upload direct Cloudinary
   * POST /api/v1/media/cloudinary-auth
   */
  async getCloudinaryAuth(folder: MediaFolder = "uploads"): Promise<CloudinaryAuthResponse> {
    return apiClient.postAuth<CloudinaryAuthResponse>("/media/cloudinary-auth", { folder });
  },
};
