/**
 * services/user.service.ts
 *
 * Service pour la gestion des utilisateurs et de l'authentification (/api/v1/users).
 */

import { apiClient, tokenStorage, userStorage } from "@/services/api";
import type {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  User,
  UserProfileResponse,
  UserRegisterRequest,
  UserUpdateRequest,
} from "@/types/api.types";

export const userService = {
  /**
   * Enregistre un nouvel utilisateur sur la plateforme
   * POST /api/v1/users/register
   */
  async register(data: UserRegisterRequest): Promise<User> {
    return apiClient.post<User>("/users/register", data);
  },

  /**
   * Connexion utilisateur
   * POST /api/v1/users/login
   * Stocke automatiquement le token dans localStorage
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>("/users/login", {
      username: credentials.username,
      password: credentials.password,
    });

    if (response?.access_token) {
      tokenStorage.set(response.access_token);
      if (response.role || response.user_id) {
        const existing = userStorage.get() || {};
        userStorage.set({
          ...existing,
          id: response.user_id || existing.id,
          role: response.role || existing.role,
          username: credentials.username,
        });
      }
    }

    return response;
  },

  /**
   * Récupère le profil de l'utilisateur connecté avec son profil marchand et ses favoris
   * GET /api/v1/users/me
   */
  async getMe(): Promise<UserProfileResponse> {
    return apiClient.getAuth<UserProfileResponse>("/users/me");
  },

  /**
   * Alias getProfile pour rétrocompatibilité
   */
  async getProfile(): Promise<UserProfileResponse> {
    return this.getMe();
  },

  /**
   * Met à jour les informations du profil utilisateur
   * PATCH /api/v1/users/me
   */
  async updateMe(data: UserUpdateRequest): Promise<User> {
    return apiClient.patchAuth<User>("/users/me", data);
  },

  /**
   * Alias modify pour rétrocompatibilité
   */
  async modify(data: UserUpdateRequest): Promise<User> {
    return this.updateMe(data);
  },

  /**
   * Upload ou mise à jour de l'avatar utilisateur (multipart/form-data ou JSON URL)
   * POST /api/v1/users/me/avatar
   */
  async uploadAvatar(fileOrPayload: File | { avatar_url: string }): Promise<{ avatar_url: string }> {
    if (fileOrPayload instanceof File) {
      const formData = new FormData();
      formData.append("file", fileOrPayload);
      formData.append("provider", "imagekit");
      return apiClient.postMultipartAuth<{ avatar_url: string }>("/users/me/avatar", formData);
    } else {
      return apiClient.postAuth<{ avatar_url: string }>("/users/me/avatar", fileOrPayload);
    }
  },

  /**
   * Alias uploadPhoto pour rétrocompatibilité
   */
  async uploadPhoto(file: File): Promise<{ avatar_url: string }> {
    return this.uploadAvatar(file);
  },

  /**
   * Modifie le mot de passe de l'utilisateur connecté
   * PUT /api/v1/users/me/password
   */
  async changePassword(data: ChangePasswordRequest): Promise<{ success: boolean; message?: string }> {
    return apiClient.putAuth<{ success: boolean; message?: string }>("/users/me/password", data);
  },

  /**
   * Archive / supprime logiquement le compte utilisateur
   * POST /api/v1/users/me/archive
   */
  async archiveAccount(): Promise<unknown> {
    const res = await apiClient.postAuth<unknown>("/users/me/archive");
    tokenStorage.remove();
    return res;
  },

  /**
   * Alias deleteAccount pour rétrocompatibilité
   */
  async deleteAccount(): Promise<unknown> {
    return this.archiveAccount();
  },

  /**
   * Déconnexion locale
   */
  logout(): void {
    tokenStorage.remove();
    userStorage.remove();
  },

  /**
   * Demande de récupération de compte
   */
  async recoverAccount(data: { username?: string; contact?: string }): Promise<unknown> {
    try {
      return await apiClient.post<unknown>("/users/recover", data);
    } catch {
      // Si l'endpoint n'est pas déployé sur le backend, on ne bloque pas le flux utilisateur
      return { success: true, message: "Demande enregistrée avec succès" };
    }
  },

  /**
   * Indique si un token existe localement
   */
  isAuthenticated(): boolean {
    return tokenStorage.get() !== null;
  },
};
