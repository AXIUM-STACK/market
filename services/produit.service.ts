/**
 * services/produit.service.ts
 *
 * Service pour les endpoints du tag "produit".
 * Routes couvertes (source OpenAPI) :
 *   GET    /produit/list           — Lister les produits (paginé)
 *   GET    /produit/view/{id}      — Voir un produit
 *   POST   /produit/create         — Créer un produit (auth)
 *   PATCH  /produit/{id}           — Modifier un produit (auth)
 *   PUT    /produit/upload/photo   — Upload photo(s) de produit (auth, multipart)
 *
 * ⚠️ Pas de DELETE produit dans l'OpenAPI.
 * ⚠️ shop_id ne peut pas être modifié (absent de QueryProductUpdate).
 * ⚠️ Pas de filtre par catégorie, prix, ou boutique dans l'OpenAPI.
 */

import { apiClient } from "@/services/api";
import type {
  PaginatedProduit,
  PaginationParams,
  Produit,
  ProduitCreationRequest,
  ProduitPhotoUploadParams,
  ProduitUpdateRequest,
} from "@/types/api.types";

export const produitService = {
  /**
   * GET /produit/list
   * Lister les produits avec pagination.
   * Auth : NON requise
   *
   * @param params - page (min:1, default:1), size (min:1, max:20, default:5)
   *
   * ⚠️ Schema de réponse = {} dans l'OpenAPI.
   * ⚠️ Aucun filtre disponible (pas de filtre par catégorie, prix, boutique...).
   */
  async list(params: PaginationParams = {}): Promise<PaginatedProduit> {
    const searchParams = new URLSearchParams();
    if (params.page !== undefined) searchParams.set("page", String(params.page));
    if (params.size !== undefined) searchParams.set("size", String(params.size));

    const query = searchParams.toString();
    const path = `/produit/list${query ? `?${query}` : ""}`;

    return apiClient.get<PaginatedProduit>(path);
  },

  /**
   * GET /produit/view/{id}
   * Voir le détail d'un produit.
   * Auth : NON requise
   *
   * @param id - Identifiant du produit (type non contraint dans l'OpenAPI)
   *
   * ⚠️ Schema de réponse = {} dans l'OpenAPI.
   */
  async view(id: string | number): Promise<Produit> {
    return apiClient.get<Produit>(`/produit/view/${id}`);
  },

  /**
   * POST /produit/create
   * Créer un nouveau produit dans une boutique.
   * Auth : OUI (Bearer Token)
   *
   * Champs obligatoires : shop_id, categorie, article, prix, description
   *
   * ⚠️ categorie est un string libre (pas d'enum dans l'OpenAPI).
   * ⚠️ prix est un entier (la devise n'est pas définie dans l'OpenAPI).
   */
  async create(data: ProduitCreationRequest): Promise<unknown> {
    return apiClient.postAuth<unknown>("/produit/create", {
      shop_id: data.shop_id,
      categorie: data.categorie,
      article: data.article,
      prix: data.prix,
      description: data.description,
    });
  },

  /**
   * PATCH /produit/{id}
   * Modifier un produit existant.
   * Auth : OUI (Bearer Token)
   *
   * @param id - ID du produit (string dans l'OpenAPI)
   *
   * ⚠️ shop_id ne peut PAS être modifié (absent de QueryProductUpdate).
   * Tous les champs du body sont optionnels.
   */
  async modify(id: string, data: ProduitUpdateRequest): Promise<unknown> {
    const body: Record<string, unknown> = {};
    if (data.categorie !== undefined) body.categorie = data.categorie;
    if (data.article !== undefined) body.article = data.article;
    if (data.prix !== undefined) body.prix = data.prix;
    if (data.description !== undefined) body.description = data.description;
    return apiClient.patchAuth<unknown>(`/produit/${id}`, body);
  },

  /**
   * PUT /produit/upload/photo
   * Uploader ou remplacer des photos de produit.
   * Auth : OUI (Bearer Token)
   * Content-Type : multipart/form-data
   *
   * @param params.id      - ID du produit (query param obligatoire, string ou UUID)
   * @param params.indexs  - Indices des photos à remplacer (query param optionnel)
   * @param images         - Liste de fichiers images (au moins 1)
   *
   * ⚠️ Format des fichiers acceptés : NON DÉFINI dans l'OpenAPI.
   * ⚠️ Comportement sans indexs : NON DOCUMENTÉ dans l'OpenAPI.
   */
  async uploadPhotos(
    params: ProduitPhotoUploadParams,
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
      `/produit/upload/photo?${searchParams.toString()}`,
      formData
    );
  },
};
