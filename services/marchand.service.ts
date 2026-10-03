/**
 * services/marchand.service.ts
 *
 * Service pour les marchands publics (/api/v1/public/merchants).
 */

import { apiClient } from "@/services/api";
import type {
  MerchantProfileUpsertRequest,
  PublicMerchant,
  PublicMerchantFilters,
} from "@/types/api.types";

export const marchandService = {
  /**
   * Liste paginée des marchands publics
   * GET /api/v1/public/merchants
   */
  async list(filters: PublicMerchantFilters = {}): Promise<PublicMerchant[]> {
    const searchParams = new URLSearchParams();

    if (filters.page !== undefined) searchParams.set("page", String(filters.page));
    const limit = filters.limit ?? (filters as any).size ?? 20;
    searchParams.set("limit", String(limit));

    if (filters.q) searchParams.set("q", filters.q);
    if (filters.is_verified !== undefined) {
      searchParams.set("is_verified", String(filters.is_verified));
    }
    if (filters.sort) searchParams.set("sort", filters.sort);

    const query = searchParams.toString();
    const endpoint = `/public/merchants${query ? `?${query}` : ""}`;

    const res = await apiClient.get<PublicMerchant[] | { items: PublicMerchant[] }>(endpoint);
    return Array.isArray(res) ? res : (res as any)?.items || [];
  },

  /**
   * Détail d'un marchand public par son ID ou @username
   * GET /api/v1/public/merchants/{merchant_id}
   */
  async view(merchantIdOrUsername: string | number): Promise<PublicMerchant> {
    const cleanId = String(merchantIdOrUsername).replace(/^@/, "");
    return apiClient.get<PublicMerchant>(`/public/merchants/${encodeURIComponent(cleanId)}`);
  },

  /**
   * Création ou mise à jour du profil marchand (appel /merchant/profile)
   */
  async register(data: { contact?: string; whatsapp_number?: string; bio?: string }): Promise<unknown> {
    const whatsapp = data.whatsapp_number || data.contact || "";
    return apiClient.putAuth<unknown>("/merchant/profile", {
      whatsapp_number: whatsapp,
      bio: data.bio,
    });
  },

  /**
   * Modification du profil marchand
   */
  async modify(data: { contact?: string; whatsapp_number?: string; bio?: string }): Promise<unknown> {
    return this.register(data);
  },
};
