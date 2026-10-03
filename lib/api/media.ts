/**
 * lib/api/media.ts
 *
 * API Client dédié à la gestion des médias et uploads.
 * Respecte strictement le contrat FastAPI /api/v1/media et routes associées.
 */

import { mediaService } from "@/services/media.service";
import { merchantService } from "@/services/merchant.service";
import { userService } from "@/services/user.service";
import type {
  CloudinaryAuthResponse,
  ImageKitAuthResponse,
  MediaFolder,
  MediaProvider,
  MediaProvidersResponse,
  PresignedUploadRequest,
  PresignedUploadResponse,
  ProductImage,
  ProductImageAttachRequest,
  ShopImageAttachRequest,
} from "@/types/api.types";

export const mediaApi = {
  /**
   * Récupère la liste des providers configurés côté backend
   * GET /api/v1/media/providers
   */
  async getProviders(): Promise<MediaProvidersResponse> {
    return mediaService.getProviders();
  },

  /**
   * Obtient les credentials temporaires pour upload direct ImageKit
   * GET /api/v1/media/imagekit-auth
   */
  async getImageKitAuth(): Promise<ImageKitAuthResponse> {
    return mediaService.getImageKitAuth();
  },

  /**
   * Obtient les paramètres d'authentification pour upload Cloudinary
   * POST /api/v1/media/cloudinary-auth
   */
  async getCloudinaryAuth(folder: MediaFolder = "uploads"): Promise<CloudinaryAuthResponse> {
    return mediaService.getCloudinaryAuth(folder);
  },

  /**
   * Obtient une URL pré-signée pour upload direct S3
   * POST /api/v1/media/presign-upload
   */
  async getPresignedUpload(data: PresignedUploadRequest): Promise<PresignedUploadResponse> {
    return mediaService.presignUpload(data);
  },

  /**
   * Upload générique via FastAPI (fallback local ou provider serveur)
   * POST /api/v1/media/upload
   */
  async uploadGeneric(
    file: File,
    folder: MediaFolder = "uploads",
    provider?: MediaProvider
  ): Promise<{ url: string; file_id: string; provider: string }> {
    return mediaService.uploadFile(file, folder, provider);
  },

  /**
   * Associe une image uploadée à un produit
   * POST /api/v1/merchant/products/{product_id}/images
   */
  async attachProductImage(
    productId: string,
    data: ProductImageAttachRequest
  ): Promise<ProductImage> {
    return merchantService.addProductImage(productId, data);
  },

  /**
   * Supprime une image d'un produit
   * DELETE /api/v1/merchant/products/{product_id}/images/{image_id}
   */
  async deleteProductImage(
    productId: string,
    imageId: string
  ): Promise<{ success: boolean; message?: string }> {
    return merchantService.deleteProductImage(productId, imageId);
  },

  /**
   * Associe une image (logo ou couverture) à une boutique
   * POST /api/v1/merchant/shops/{shop_id}/images
   */
  async attachShopImage(
    shopId: string,
    data: ShopImageAttachRequest
  ): Promise<{ url: string; role: string }> {
    return merchantService.attachShopImage(shopId, data);
  },

  /**
   * Met à jour l'avatar utilisateur
   * POST /api/v1/users/me/avatar
   */
  async updateAvatar(data: { avatar_url: string } | File): Promise<{ avatar_url: string }> {
    return userService.uploadAvatar(data);
  },
};
