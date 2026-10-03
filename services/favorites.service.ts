/**
 * services/favorites.service.ts
 *
 * Service pour la gestion des favoris utilisateur (/api/v1/favorites).
 */

import { apiClient } from "@/services/api";
import type { FavoriteToggleResponse, Product } from "@/types/api.types";

export const favoritesService = {
  /**
   * Ajoute ou retire un produit des favoris
   * POST /api/v1/favorites/toggle/{product_id}
   */
  async toggle(productId: string): Promise<FavoriteToggleResponse> {
    return apiClient.postAuth<FavoriteToggleResponse>(
      `/favorites/toggle/${encodeURIComponent(productId)}`
    );
  },

  /**
   * Récupère la liste rapide des UUIDs de tous les produits favoris de l'utilisateur
   * GET /api/v1/favorites/my-ids
   */
  async getMyIds(): Promise<string[]> {
    try {
      const res = await apiClient.getAuth<string[] | { ids: string[] }>("/favorites/my-ids");
      return Array.isArray(res) ? res : (res as any)?.ids || [];
    } catch {
      return [];
    }
  },

  /**
   * Liste complète des produits favoris de l'utilisateur
   * GET /api/v1/favorites
   */
  async list(page: number = 1, limit: number = 20): Promise<Product[]> {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    const res = await apiClient.getAuth<any[] | { items: any[] }>(`/favorites?${params.toString()}`);
    const items = Array.isArray(res) ? res : (res as any)?.items || [];

    // Normalisation : si l'API retourne l'entité Favorite { product: ... } ou directement Product
    return items.map((item: any) => (item.product ? item.product : item));
  },
};
