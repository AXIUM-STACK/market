/**
 * services/api.ts
 *
 * Client HTTP de base pour l'API AXIUMarket.
 * Base URL : process.env.NEXT_PUBLIC_API_URL
 * Auth : OAuth2 Bearer Token stocké en localStorage
 *
 * Gestion des erreurs basée sur le format HTTPValidationError confirmé dans l'OpenAPI.
 */

import type { ApiError, HTTPValidationError } from "@/types/api.types";

// ─────────────────────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────────────────────

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://axium-market-api.onrender.com";

const TOKEN_KEY = "axium_access_token";

// ─────────────────────────────────────────────────────────────────────────────
// Gestion du token
// ─────────────────────────────────────────────────────────────────────────────

export const tokenStorage = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
  },
  set(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(TOKEN_KEY, token);
  },
  remove(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(TOKEN_KEY);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Classe d'erreur API personnalisée
// ─────────────────────────────────────────────────────────────────────────────

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: ApiError | HTTPValidationError | unknown,
    message?: string
  ) {
    super(message ?? `API Error ${status}`);
    this.name = "ApiRequestError";
  }

  /** Retourne true si l'erreur est une erreur de validation (422) */
  isValidationError(): this is ApiRequestError & {
    body: HTTPValidationError;
  } {
    return this.status === 422;
  }

  /** Retourne true si l'erreur est une erreur d'authentification (401) */
  isUnauthorized(): boolean {
    return this.status === 401;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Types internes
// ─────────────────────────────────────────────────────────────────────────────

type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

interface RequestOptions {
  /** Si true, ajoute le header Authorization: Bearer <token> */
  auth?: boolean;
  /** Si true, la réponse est retournée sans parser le JSON */
  rawResponse?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Fonction core : request JSON
// ─────────────────────────────────────────────────────────────────────────────

async function request<T>(
  method: HttpMethod,
  path: string,
  body?: Record<string, unknown> | null,
  options: RequestOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options.auth) {
    const token = tokenStorage.get();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let errorBody: unknown;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = { detail: response.statusText };
    }
    throw new ApiRequestError(response.status, errorBody);
  }

  if (options.rawResponse) {
    return response as unknown as T;
  }

  // Certains endpoints retournent un corps vide
  const text = await response.text();
  if (!text) return {} as T;

  return JSON.parse(text) as T;
}

// ─────────────────────────────────────────────────────────────────────────────
// Fonction core : request form-urlencoded (utilisée pour /user/login)
// ─────────────────────────────────────────────────────────────────────────────

async function requestForm<T>(
  method: HttpMethod,
  path: string,
  formData: Record<string, string>
): Promise<T> {
  const body = new URLSearchParams(formData).toString();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!response.ok) {
    let errorBody: unknown;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = { detail: response.statusText };
    }
    throw new ApiRequestError(response.status, errorBody);
  }

  const text = await response.text();
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

// ─────────────────────────────────────────────────────────────────────────────
// Fonction core : request multipart/form-data (upload fichiers)
// ─────────────────────────────────────────────────────────────────────────────

async function requestMultipart<T>(
  method: HttpMethod,
  path: string,
  formData: FormData,
  options: RequestOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {};

  if (options.auth) {
    const token = tokenStorage.get();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  // Ne pas définir Content-Type : le navigateur le définit automatiquement
  // avec le boundary pour multipart/form-data
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: formData,
  });

  if (!response.ok) {
    let errorBody: unknown;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = { detail: response.statusText };
    }
    throw new ApiRequestError(response.status, errorBody);
  }

  const text = await response.text();
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

// ─────────────────────────────────────────────────────────────────────────────
// Export de l'API client
// ─────────────────────────────────────────────────────────────────────────────

export const apiClient = {
  /**
   * GET sans authentification
   */
  get<T>(path: string): Promise<T> {
    return request<T>("GET", path, null, { auth: false });
  },

  /**
   * GET avec authentification
   */
  getAuth<T>(path: string): Promise<T> {
    return request<T>("GET", path, null, { auth: true });
  },

  /**
   * POST sans authentification (JSON)
   */
  post<T>(path: string, body: Record<string, unknown>): Promise<T> {
    return request<T>("POST", path, body, { auth: false });
  },

  /**
   * POST avec authentification (JSON)
   */
  postAuth<T>(path: string, body: Record<string, unknown>): Promise<T> {
    return request<T>("POST", path, body, { auth: true });
  },

  /**
   * POST sans body + authentification (pour /user/me)
   */
  postAuthNoBody<T>(path: string): Promise<T> {
    return request<T>("POST", path, null, { auth: true });
  },

  /**
   * POST form-urlencoded sans authentification (pour /user/login)
   */
  postForm<T>(path: string, formData: Record<string, string>): Promise<T> {
    return requestForm<T>("POST", path, formData);
  },

  /**
   * PATCH avec authentification (JSON)
   */
  patchAuth<T>(path: string, body: Record<string, unknown>): Promise<T> {
    return request<T>("PATCH", path, body, { auth: true });
  },

  /**
   * PUT multipart avec authentification (upload fichiers)
   */
  putMultipartAuth<T>(path: string, formData: FormData): Promise<T> {
    return requestMultipart<T>("PUT", path, formData, { auth: true });
  },
};
