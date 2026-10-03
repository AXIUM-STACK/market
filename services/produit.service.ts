/**
 * services/produit.service.ts
 *
 * Service pour les produits publics, catégories et recherche (/api/v1/public/products, /api/v1/categories, /api/v1/public/search).
 */

import { apiClient } from "@/services/api";
import type {
  Category,
  GlobalSearchResponse,
  Product,
  PublicProductFilters,
} from "@/types/api.types";

export const produitService = {
  /**
   * Liste paginée et filtrée des produits publics
   * GET /api/v1/public/products
   */
  async list(filters: PublicProductFilters = {}): Promise<Product[]> {
    const searchParams = new URLSearchParams();

    if (filters.page !== undefined) searchParams.set("page", String(filters.page));
    const limit = filters.limit ?? (filters as any).size ?? 20;
    searchParams.set("limit", String(limit));

    if (filters.category) searchParams.set("category", filters.category);
    if (filters.shop) searchParams.set("shop", filters.shop);
    if (filters.q) searchParams.set("q", filters.q);
    if (filters.in_stock !== undefined) searchParams.set("in_stock", String(filters.in_stock));
    if (filters.featured !== undefined) searchParams.set("featured", String(filters.featured));
    if (filters.sort) searchParams.set("sort", filters.sort);

    const query = searchParams.toString();
    const endpoint = `/public/products${query ? `?${query}` : ""}`;

    const res = await apiClient.get<Product[] | { items: Product[] }>(endpoint);
    return Array.isArray(res) ? res : (res as any)?.items || [];
  },

  /**
   * Détail d'un produit public par shop_slug et product_slug
   * GET /api/v1/public/products/{shop_slug}/{product_slug}
   */
  async getBySlug(shopSlug: string, productSlug: string): Promise<Product> {
    return apiClient.get<Product>(`/public/products/${encodeURIComponent(shopSlug)}/${encodeURIComponent(productSlug)}`);
  },

  /**
   * Récupération d'un produit par ID ou slugs.
   * Gère le fallback si un ID ou shopSlug/productSlug est passé.
   */
  async view(idOrSlug: string, optionalProductSlug?: string): Promise<Product> {
    if (optionalProductSlug) {
      return this.getBySlug(idOrSlug, optionalProductSlug);
    }

    // Si on a un format "shopSlug/productSlug" dans la chaîne
    if (idOrSlug.includes("/")) {
      const [shop, prod] = idOrSlug.split("/");
      return this.getBySlug(shop, prod);
    }

    // Sinon, essayer de trouver dans la liste publique par ID ou slug
    try {
      const results = await this.list({ q: idOrSlug, limit: 1 });
      const found = results.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
      if (found) return found;
    } catch {
      // Ignorer et tenter le fetch direct
    }

    return apiClient.get<Product>(`/public/products/${encodeURIComponent(idOrSlug)}`);
  },

  /**
   * Incrémentation atomique du compteur de vues d'un produit
   * POST /api/v1/public/products/{id}/view
   */
  async incrementView(productId: string): Promise<{ success: boolean; view_count?: number }> {
    try {
      return await apiClient.post<{ success: boolean; view_count?: number }>(
        `/public/products/${encodeURIComponent(productId)}/view`
      );
    } catch {
      // Échoue silencieusement si rate limit atteint
      return { success: false };
    }
  },

  /**
   * Liste hiérarchique des catégories de produits
   * GET /api/v1/categories
   */
  async getCategories(): Promise<Category[]> {
    const res = await apiClient.get<Category[] | { items: Category[] }>("/categories");
    return Array.isArray(res) ? res : (res as any)?.items || [];
  },

  /**
   * Recherche globale simultanée (produits, boutiques, marchands)
   * GET /api/v1/public/search
   */
  async search(query: string, limit: number = 20): Promise<GlobalSearchResponse> {
    const params = new URLSearchParams({ q: query, limit: String(limit) });
    return apiClient.get<GlobalSearchResponse>(`/public/search?${params.toString()}`);
  },

  /**
   * Alias de suppression pour compatibilité (redirigé vers merchant/products archive)
   */
  async delete(id: string): Promise<unknown> {
    return apiClient.postAuth<unknown>(`/merchant/products/${encodeURIComponent(id)}/archive`);
  },
};
