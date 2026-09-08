/**
 * services/marchand.service.ts
 *
 * Service pour les endpoints du tag "marchand".
 * Routes couvertes (source OpenAPI) :
 *   GET    /marchand/list        — Lister les marchands (paginé)
 *   GET    /marchand/view/{id}   — Voir un marchand
 *   POST   /marchand/register    — Créer un profil marchand (auth)
 *   PATCH  /marchand/modify      — Modifier le profil marchand (auth)
 *
 * ⚠️ Pas d'upload photo marchand dans l'OpenAPI.
 * ⚠️ Pas de DELETE marchand dans l'OpenAPI.
 */

import { apiClient } from "@/services/api";
import type {
  Marchand,
  MarchandCreationRequest,
  MarchandUpdateRequest,
  PaginatedMarchand,
  PaginationParams,
} from "@/types/api.types";

export const marchandService = {
  /**
   * GET /marchand/list
   * Lister les marchands avec pagination.
   * Auth : NON requise
   *
   * @param params - page (min:1, default:1), size (min:1, max:20, default:5)
   *
   * ⚠️ Schema de réponse = {} dans l'OpenAPI.
   * Aucun filtre de recherche disponible (seulement pagination).
   */
  async list(params: PaginationParams = {}): Promise<PaginatedMarchand> {
    const searchParams = new URLSearchParams();
    if (params.page !== undefined) searchParams.set("page", String(params.page));
    if (params.size !== undefined) searchParams.set("size", String(params.size));

    const query = searchParams.toString();
    const path = `/marchand/list${query ? `?${query}` : ""}`;

    return apiClient.get<PaginatedMarchand>(path);
  },

  /**
   * GET /marchand/view/{id}
   * Voir le détail d'un marchand.
   * Auth : NON requise
   *
   * @param id - Identifiant du marchand (type non contraint dans l'OpenAPI)
   *
   * ⚠️ Schema de réponse = {} dans l'OpenAPI.
   */
  async view(id: string | number): Promise<Marchand> {
    return apiClient.get<Marchand>(`/marchand/view/${id}`);
  },

  /**
   * POST /marchand/register
   * Créer un profil marchand pour l'utilisateur connecté.
   * Auth : OUI (Bearer Token)
   *
   * Champs obligatoires : contact
   * Champs optionnels   : bio (default: "Pas encore de bio")
   */
  async register(data: MarchandCreationRequest): Promise<unknown> {
    const body: Record<string, unknown> = {
      contact: data.contact,
    };
    if (data.bio !== undefined) body.bio = data.bio;
    return apiClient.postAuth<unknown>("/marchand/register", body);
  },

  /**
   * PATCH /marchand/modify
   * Modifier le profil marchand de l'utilisateur connecté.
   * Auth : OUI (Bearer Token)
   *
   * ⚠️ Pas d'ID marchand dans le body : cible le marchand de l'user connecté.
   * Tous les champs sont optionnels.
   */
  async modify(data: MarchandUpdateRequest): Promise<unknown> {
    const body: Record<string, unknown> = {};
    if (data.contact !== undefined) body.contact = data.contact;
    if (data.bio !== undefined) body.bio = data.bio;
    return apiClient.patchAuth<unknown>("/marchand/modify", body);
  },
};
