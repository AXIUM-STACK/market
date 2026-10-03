/**
 * services/merchant.service.ts
 *
 * Service pour l'espace marchand (/api/v1/merchant).
 */

import { apiClient } from "@/services/api";
import type {
  MerchantProfile,
  MerchantProfileUpsertRequest,
  MerchantStats,
  Product,
  ProductCreateRequest,
  ProductImage,
  ProductStatus,
  ProductUpdateRequest,
  Shop,
  ShopCreateRequest,
  ShopUpdateRequest,
} from "@/types/api.types";

export const merchantService = {
  /**
   * Récupère le profil marchand de l'utilisateur connecté
   * GET /api/v1/merchant/profile
   */
  async getProfile(): Promise<MerchantProfile> {
    return apiClient.getAuth<MerchantProfile>("/merchant/profile");
  },

  /**
   * Crée ou met à jour le profil marchand (UPSERT)
   * PUT /api/v1/merchant/profile
   */
  async upsertProfile(data: MerchantProfileUpsertRequest): Promise<MerchantProfile> {
    return apiClient.putAuth<MerchantProfile>("/merchant/profile", data);
  },

  /**
   * Statistiques clés du marchand (boutiques, produits actifs, brouillons, vues totales)
   * GET /api/v1/merchant/stats
   */
  async getStats(): Promise<MerchantStats> {
    return apiClient.getAuth<MerchantStats>("/merchant/stats");
  },

  /**
   * Liste des boutiques du marchand connecté
   * GET /api/v1/merchant/shops
   */
  async listShops(): Promise<Shop[]> {
    const res = await apiClient.getAuth<Shop[] | { items: Shop[] }>("/merchant/shops");
    return Array.isArray(res) ? res : (res as any)?.items || [];
  },

  /**
   * Création d'une nouvelle boutique (statut initial: PENDING_APPROVAL)
   * POST /api/v1/merchant/shops
   */
  async createShop(data: ShopCreateRequest): Promise<Shop> {
    return apiClient.postAuth<Shop>("/merchant/shops", data);
  },

  /**
   * Mise à jour d'une boutique (nom, description, logos, statut ACTIVE/PAUSED)
   * PUT /api/v1/merchant/shops/{shop_id}
   */
  async updateShop(shopId: string, data: ShopUpdateRequest): Promise<Shop> {
    return apiClient.putAuth<Shop>(`/merchant/shops/${encodeURIComponent(shopId)}`, data);
  },

  /**
   * Upload ou association d'une image pour la boutique (logo ou couverture)
   * POST /api/v1/merchant/shops/{shop_id}/images
   */
  async uploadShopImage(
    shopId: string,
    fileOrPayload: File | { role: "logo" | "cover"; url: string; file_id?: string },
    role?: "logo" | "cover"
  ): Promise<{ url: string; role: string }> {
    const chosenRole = role || (fileOrPayload instanceof File ? "logo" : fileOrPayload.role) || "logo";
    if (fileOrPayload instanceof File) {
      const formData = new FormData();
      formData.append("file", fileOrPayload);
      formData.append("role", chosenRole);
      formData.append("provider", "imagekit");
      const res = await apiClient.postMultipartAuth<any>(
        `/merchant/shops/${encodeURIComponent(shopId)}/images`,
        formData
      );
      const url = res?.url || (chosenRole === "cover" ? res?.cover_image_url : res?.logo_url) || "";
      return { url, role: chosenRole };
    } else {
      const res = await apiClient.postAuth<any>(
        `/merchant/shops/${encodeURIComponent(shopId)}/images`,
        fileOrPayload
      );
      const url = res?.url || (chosenRole === "cover" ? res?.cover_image_url : res?.logo_url) || "";
      return { url, role: chosenRole };
    }
  },

  /**
   * Association directe d'une URL de média à une boutique
   */
  async attachShopImage(
    shopId: string,
    data: { role: "logo" | "cover"; url: string; file_id?: string }
  ): Promise<{ url: string; role: string }> {
    const res = await apiClient.postAuth<any>(
      `/merchant/shops/${encodeURIComponent(shopId)}/images`,
      data
    );
    const chosenRole = data.role || "logo";
    const url = res?.url || (chosenRole === "cover" ? res?.cover_image_url : res?.logo_url) || data.url;
    return { url, role: chosenRole };
  },

  /**
   * Archivage / suppression logique d'une boutique
   * POST /api/v1/merchant/shops/{shop_id}/archive
   */
  async archiveShop(shopId: string): Promise<{ success: boolean; message?: string }> {
    return apiClient.postAuth<{ success: boolean; message?: string }>(
      `/merchant/shops/${encodeURIComponent(shopId)}/archive`
    );
  },

  /**
   * Liste des produits du marchand avec filtres optionnels
   * GET /api/v1/merchant/products
   */
  async listProducts(params?: {
    shop_id?: string;
    status_filter?: ProductStatus;
  }): Promise<Product[]> {
    const searchParams = new URLSearchParams();
    if (params?.shop_id) searchParams.set("shop_id", params.shop_id);
    if (params?.status_filter) searchParams.set("status_filter", params.status_filter);

    const query = searchParams.toString();
    const endpoint = `/merchant/products${query ? `?${query}` : ""}`;

    const res = await apiClient.getAuth<Product[] | { items: Product[] }>(endpoint);
    return Array.isArray(res) ? res : (res as any)?.items || [];
  },

  /**
   * Création d'un produit dans une boutique appartenant au marchand
   * POST /api/v1/merchant/products
   */
  async createProduct(data: ProductCreateRequest): Promise<Product> {
    return apiClient.postAuth<Product>("/merchant/products", data);
  },

  /**
   * Mise à jour d'un produit existant
   * PUT /api/v1/merchant/products/{product_id}
   */
  async updateProduct(productId: string, data: ProductUpdateRequest): Promise<Product> {
    return apiClient.putAuth<Product>(`/merchant/products/${encodeURIComponent(productId)}`, data);
  },

  /**
   * Upload ou ajout d'une image à un produit (max 5 images par produit)
   * POST /api/v1/merchant/products/{product_id}/images
   */
  async addProductImage(
    productId: string,
    fileOrPayload:
      | File
      | {
          url: string;
          file_id?: string;
          file_name?: string;
          width?: number;
          height?: number;
          alt_text?: string | null;
          sort_order?: number;
        },
    options?: { alt_text?: string; sort_order?: number }
  ): Promise<ProductImage> {
    if (fileOrPayload instanceof File) {
      const formData = new FormData();
      formData.append("file", fileOrPayload);
      if (options?.alt_text) formData.append("alt_text", options.alt_text);
      if (options?.sort_order !== undefined) {
        formData.append("sort_order", String(options.sort_order));
      }
      formData.append("provider", "imagekit");
      return apiClient.postMultipartAuth<ProductImage>(
        `/merchant/products/${encodeURIComponent(productId)}/images`,
        formData
      );
    } else {
      return apiClient.postAuth<ProductImage>(
        `/merchant/products/${encodeURIComponent(productId)}/images`,
        fileOrPayload
      );
    }
  },

  /**
   * Suppression d'une image de produit
   * DELETE /api/v1/merchant/products/{product_id}/images/{image_id}
   */
  async deleteProductImage(
    productId: string,
    imageId: string
  ): Promise<{ success: boolean; message?: string }> {
    return apiClient.deleteAuth<{ success: boolean; message?: string }>(
      `/merchant/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`
    );
  },

  /**
   * Archivage d'un produit
   * POST /api/v1/merchant/products/{product_id}/archive
   */
  async archiveProduct(productId: string): Promise<{ success: boolean; message?: string }> {
    return apiClient.postAuth<{ success: boolean; message?: string }>(
      `/merchant/products/${encodeURIComponent(productId)}/archive`
    );
  },
};
