/**
 * services/admin.service.ts
 *
 * Service d'administration réservé au rôle SUPER_ADMIN (/api/v1/admin).
 */

import { apiClient } from "@/services/api";
import type {
  AdminApproveShopRequest,
  AdminBlockProductRequest,
  AdminRejectShopRequest,
  AdminRenewShopRequest,
  Product,
  Shop,
} from "@/types/api.types";

export const adminService = {
  /**
   * Boutiques en attente d'approbation
   * GET /api/v1/admin/shops/pending
   */
  async getPendingShops(): Promise<Shop[]> {
    const res = await apiClient.getAuth<Shop[] | { items: Shop[] }>("/admin/shops/pending");
    return Array.isArray(res) ? res : (res as any)?.items || [];
  },

  /**
   * Approuver une boutique pour une durée de 1 à 12 mois
   * POST /api/v1/admin/shops/{shop_id}/approve
   */
  async approveShop(shopId: string, durationMonths: number = 6): Promise<Shop> {
    const body: AdminApproveShopRequest = {
      duration_months: Math.min(12, Math.max(1, durationMonths)),
    };
    return apiClient.postAuth<Shop>(`/admin/shops/${encodeURIComponent(shopId)}/approve`, body);
  },

  /**
   * Rejeter une boutique avec motif obligatoire
   * POST /api/v1/admin/shops/{shop_id}/reject
   */
  async rejectShop(shopId: string, rejectionReason: string): Promise<Shop> {
    const body: AdminRejectShopRequest = {
      rejection_reason: rejectionReason,
    };
    return apiClient.postAuth<Shop>(`/admin/shops/${encodeURIComponent(shopId)}/reject`, body);
  },

  /**
   * Suspendre temporairement une boutique
   * POST /api/v1/admin/shops/{shop_id}/suspend
   */
  async suspendShop(shopId: string): Promise<Shop> {
    return apiClient.postAuth<Shop>(`/admin/shops/${encodeURIComponent(shopId)}/suspend`);
  },

  /**
   * Bloquer définitivement une boutique
   * POST /api/v1/admin/shops/{shop_id}/block
   */
  async blockShop(shopId: string): Promise<Shop> {
    return apiClient.postAuth<Shop>(`/admin/shops/${encodeURIComponent(shopId)}/block`);
  },

  /**
   * Renouveler une boutique pour des mois additionnels
   * POST /api/v1/admin/shops/{shop_id}/renew
   */
  async renewShop(shopId: string, additionalMonths: number = 3): Promise<Shop> {
    const body: AdminRenewShopRequest = {
      additional_months: Math.min(12, Math.max(1, additionalMonths)),
    };
    return apiClient.postAuth<Shop>(`/admin/shops/${encodeURIComponent(shopId)}/renew`, body);
  },

  /**
   * Bloquer un produit avec un motif de modération
   * POST /api/v1/admin/products/{product_id}/block
   */
  async blockProduct(productId: string, blockedReason: string): Promise<Product> {
    const body: AdminBlockProductRequest = {
      blocked_reason: blockedReason,
    };
    return apiClient.postAuth<Product>(`/admin/products/${encodeURIComponent(productId)}/block`, body);
  },

  /**
   * Débloquer un produit
   * POST /api/v1/admin/products/{product_id}/unblock
   */
  async unblockProduct(productId: string): Promise<Product> {
    return apiClient.postAuth<Product>(`/admin/products/${encodeURIComponent(productId)}/unblock`);
  },

  /**
   * Déclencher la synchronisation des boutiques expirées
   * POST /api/v1/admin/shops/sync-expired
   */
  async syncExpiredShops(): Promise<{ success: boolean; expired_count?: number; message?: string }> {
    return apiClient.postAuth<{ success: boolean; expired_count?: number; message?: string }>(
      "/admin/shops/sync-expired"
    );
  },
};
