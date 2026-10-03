/**
 * services/boutique.service.ts
 *
 * Service pour les boutiques publiques (/api/v1/public/shops).
 */

import { apiClient } from "@/services/api";
import type { PublicShopFilters, Shop } from "@/types/api.types";

export const boutiqueService = {
  /**
   * Liste paginée des boutiques publiques actives
   * GET /api/v1/public/shops
   */
  async list(filters: PublicShopFilters = {}): Promise<Shop[]> {
    const searchParams = new URLSearchParams();

    if (filters.page !== undefined) searchParams.set("page", String(filters.page));
    const limit = filters.limit ?? (filters as any).size ?? 20;
    searchParams.set("limit", String(limit));

    if (filters.q) searchParams.set("q", filters.q);
    if (filters.featured !== undefined) searchParams.set("featured", String(filters.featured));
    if (filters.sort) searchParams.set("sort", filters.sort);

    const query = searchParams.toString();
    const endpoint = `/public/shops${query ? `?${query}` : ""}`;

    const res = await apiClient.get<Shop[] | { items: Shop[] }>(endpoint);
    return Array.isArray(res) ? res : (res as any)?.items || [];
  },

  /**
   * Détail d'une boutique publique et de ses produits actifs
   * GET /api/v1/public/shops/{slug}
   */
  async getBySlug(slug: string): Promise<Shop> {
    return apiClient.get<Shop>(`/public/shops/${encodeURIComponent(slug)}`);
  },

  /**
   * Consulter une boutique par son slug ou son ID
   */
  async view(slugOrId: string | number): Promise<Shop> {
    const identifier = String(slugOrId);
    try {
      return await this.getBySlug(identifier);
    } catch {
      // Si la recherche directe échoue (par exemple si c'est un UUID), chercher dans la liste
      const shops = await this.list({ limit: 50 });
      const found = shops.find((s) => s.id === identifier || s.slug === identifier);
      if (found) {
        return found;
      }
      throw new Error("Boutique introuvable");
    }
  },

  /**
   * Alias de suppression pour compatibilité (redirigé vers merchant/shops archive)
   */
  async delete(shopId: string): Promise<unknown> {
    return apiClient.postAuth<unknown>(`/merchant/shops/${encodeURIComponent(shopId)}/archive`);
  },
};
