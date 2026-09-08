/**
 * services/boutique.service.ts
 *
 * Service pour les endpoints du tag "boutique".
 * Routes couvertes (source OpenAPI) :
 *   GET    /boutique/list           — Lister les boutiques (paginé)
 *   GET    /boutique/view/{id}      — Voir une boutique
 *   POST   /boutique/create         — Créer une boutique (auth)
 *   PATCH  /boutique/{id}           — Modifier une boutique (auth)
 *   PUT    /boutique/upload/photo   — Upload photo(s) de boutique (auth, multipart)
 *
 * ⚠️ Pas de DELETE boutique dans l'OpenAPI.
 * ⚠️ L'adresse textuelle ne peut pas être modifiée (absente de QueryShopUpdate).
 * ⚠️ L'ordre des axes X/Y (longitude/latitude) n'est pas précisé dans l'OpenAPI.
 */

import { apiClient } from "@/services/api";
import type {
  Boutique,
  BoutiqueCreationRequest,
  BoutiquePhotoUploadParams,
  BoutiqueUpdateRequest,
  PaginatedBoutique,
  PaginationParams,
} from "@/types/api.types";

export const boutiqueService = {
  /**
   * GET /boutique/list
   * Lister les boutiques avec pagination.
   * Auth : NON requise
   *
   * @param params - page (min:1, default:1), size (min:1, max:20, default:5)
   *
   * ⚠️ Schema de réponse = {} dans l'OpenAPI.
   * ⚠️ Aucun filtre disponible (pas de filtre par nom, adresse, zone géo...).
   */
  async list(params: PaginationParams = {}): Promise<PaginatedBoutique> {
    const searchParams = new URLSearchParams();
    if (params.page !== undefined) searchParams.set("page", String(params.page));
    if (params.size !== undefined) searchParams.set("size", String(params.size));

    const query = searchParams.toString();
    const path = `/boutique/list${query ? `?${query}` : ""}`;

    return apiClient.get<PaginatedBoutique>(path);
  },

  /**
   * GET /boutique/view/{id}
   * Voir le détail d'une boutique.
   * Auth : NON requise
   *
   * @param id - Identifiant de la boutique (type non contraint dans l'OpenAPI)
   *
   * ⚠️ Schema de réponse = {} dans l'OpenAPI.
   */
  async view(id: string | number): Promise<Boutique> {
    return apiClient.get<Boutique>(`/boutique/view/${id}`);
  },

  /**
   * POST /boutique/create
   * Créer une nouvelle boutique pour le marchand connecté.
   * Auth : OUI (Bearer Token)
   *
   * Champs obligatoires : X, Y, adresse, name
   * Champs optionnels   : description (default: "Pas de description")
   */
  async create(data: BoutiqueCreationRequest): Promise<unknown> {
    const body: Record<string, unknown> = {
      X: data.X,
      Y: data.Y,
      adresse: data.adresse,
      name: data.name,
    };
    if (data.description !== undefined) body.description = data.description;
    return apiClient.postAuth<unknown>("/boutique/create", body);
  },

  /**
   * PATCH /boutique/{id}
   * Modifier une boutique existante.
   * Auth : OUI (Bearer Token)
   *
   * @param id - ID de la boutique (string ou UUID)
   *
   * ⚠️ adresse ne peut PAS être modifiée (absent de QueryShopUpdate).
   * Tous les champs du body sont optionnels.
   */
  async modify(id: string, data: BoutiqueUpdateRequest): Promise<unknown> {
    const body: Record<string, unknown> = {};
    if (data.X !== undefined) body.X = data.X;
    if (data.Y !== undefined) body.Y = data.Y;
    if (data.description !== undefined) body.description = data.description;
    if (data.name !== undefined) body.name = data.name;
    return apiClient.patchAuth<unknown>(`/boutique/${id}`, body);
  },

  /**
   * PUT /boutique/upload/photo
   * Uploader ou remplacer des photos de boutique.
   * Auth : OUI (Bearer Token)
   * Content-Type : multipart/form-data
   *
   * @param params.id      - ID de la boutique (query param obligatoire)
   * @param params.indexs  - Indices des photos à remplacer (query param optionnel)
   * @param images         - Liste de fichiers images (au moins 1)
   *
   * ⚠️ Format des fichiers acceptés : NON DÉFINI dans l'OpenAPI.
   * ⚠️ Comportement sans indexs : NON DOCUMENTÉ dans l'OpenAPI.
   */
  async uploadPhotos(
    params: BoutiquePhotoUploadParams,
    images: File[]
  ): Promise<unknown> {
    // Construire les query params
    const searchParams = new URLSearchParams({ id: params.id });
    if (params.indexs && params.indexs.length > 0) {
      params.indexs.forEach((i) => searchParams.append("indexs", String(i)));
    }

    const formData = new FormData();
    images.forEach((img) => formData.append("images", img));

    return apiClient.putMultipartAuth<unknown>(
      `/boutique/upload/photo?${searchParams.toString()}`,
      formData
    );
  },
};
