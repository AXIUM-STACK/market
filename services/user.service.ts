/**
 * services/user.service.ts
 *
 * Service pour les endpoints du tag "user".
 * Routes couvertes (source OpenAPI) :
 *   POST   /user/register      — Créer un compte
 *   POST   /user/login         — Se connecter (form-urlencoded)
 *   POST   /user/me            — Profil utilisateur courant (auth)
 *   PATCH  /user/modify        — Modifier le compte (auth)
 *   PUT    /user/upload/photo  — Upload photo de profil (auth, multipart)
 */

import { apiClient, tokenStorage } from "@/services/api";
import type {
  LoginRequest,
  LoginResponse,
  UserCreationRequest,
  UserProfile,
  UserUpdateRequest,
} from "@/types/api.types";

export const userService = {
  /**
   * POST /user/register
   * Créer un nouveau compte utilisateur.
   * Auth : NON requise
   */
  async register(data: UserCreationRequest): Promise<unknown> {
    return apiClient.post<unknown>("/user/register", {
      username: data.username,
      password: data.password,
    });
  },

  /**
   * POST /user/login
   * Se connecter et récupérer le token OAuth2.
   * Auth : NON requise
   * Content-Type : application/x-www-form-urlencoded
   *
   * ⚠️ Le schéma de réponse est {} dans l'OpenAPI.
   * On suppose la structure OAuth2 standard { access_token, token_type }.
   * Le token est automatiquement stocké dans localStorage si présent.
   */
  async login(credentials: Pick<LoginRequest, "username" | "password">): Promise<LoginResponse> {
    const response = await apiClient.postForm<LoginResponse>("/user/login", {
      username: credentials.username,
      password: credentials.password,
    });

    // Stocker le token si présent dans la réponse
    if (response?.access_token) {
      tokenStorage.set(response.access_token);
    }

    return response;
  },

  /**
   * POST /user/me
   * Récupérer le profil de l'utilisateur connecté.
   * Auth : OUI (Bearer Token)
   *
   * ⚠️ Le schéma de réponse est {} dans l'OpenAPI.
   */
  async getProfile(): Promise<UserProfile> {
    return apiClient.postAuthNoBody<UserProfile>("/user/me");
  },

  /**
   * PATCH /user/modify
   * Modifier le compte utilisateur courant.
   * Auth : OUI (Bearer Token)
   */
  async modify(data: UserUpdateRequest): Promise<unknown> {
    const body: Record<string, unknown> = {};
    if (data.username !== undefined) body.username = data.username;
    if (data.password !== undefined) body.password = data.password;
    return apiClient.patchAuth<unknown>("/user/modify", body);
  },

  /**
   * PUT /user/upload/photo
   * Upload une photo de profil (1 seul fichier).
   * Auth : OUI (Bearer Token)
   * Content-Type : multipart/form-data
   */
  async uploadPhoto(image: File): Promise<unknown> {
    const formData = new FormData();
    formData.append("image", image);
    return apiClient.putMultipartAuth<unknown>("/user/upload/photo", formData);
  },

  /**
   * Déconnexion locale.
   * ⚠️ Pas de POST /user/logout dans l'OpenAPI.
   * On supprime simplement le token du localStorage.
   */
  logout(): void {
    tokenStorage.remove();
  },

  /**
   * Retourne true si un token est présent en localStorage.
   * ⚠️ Ne valide pas le token côté serveur.
   */
  isAuthenticated(): boolean {
    return tokenStorage.get() !== null;
  },
};
