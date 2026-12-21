/**
 * services/api.ts
 *
 * Client HTTP centralisé pour le backend AXIUMarket API (FastAPI V1).
 * Gère :
 *  - Le préfixe /api/v1
 *  - Le proxy local (/api-proxy) côté navigateur pour éviter tout blocage CORS
 *  - L'injection automatique du token JWT Bearer
 *  - Le parsing normalisé des erreurs backend ({ success: false, error, code, field_errors })
 *  - Les formats JSON, form-urlencoded et multipart/form-data
 */

import type { ApiErrorResponse } from "@/types/api.types";

// ─────────────────────────────────────────────────────────────────────────────
// Configuration Base URL
// ─────────────────────────────────────────────────────────────────────────────

const TARGET_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://axium-market-api-ziv2-puce.vercel.app";

// En environnement navigateur, passer par /api-proxy pour contourner les limitations CORS
const API_BASE_URL =
  typeof window !== "undefined"
    ? "/api-proxy"
    : TARGET_API_URL;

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
    document.cookie = "axium_has_session=1; Path=/; SameSite=Lax";
  },
  remove(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(TOKEN_KEY);
    document.cookie = "axium_has_session=; Path=/; Max-Age=0; SameSite=Lax";
  },
};

const USER_KEY = "axium_user";

export const userStorage = {
  get<T = any>(): T | null {
    if (typeof window === "undefined") return null;
    try {
      const data = localStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  set(user: any): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  remove(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(USER_KEY);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Classe d'erreur API personnalisée
// ─────────────────────────────────────────────────────────────────────────────

export class ApiRequestError extends Error {
  public readonly code?: string;
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(
    public readonly status: number,
    public readonly body: unknown,
    message?: string
  ) {
    const parsed = ApiRequestError.parseErrorDetails(status, body);
    super(message || parsed.message);
    this.name = "ApiRequestError";
    this.code = parsed.code;
    this.fieldErrors = parsed.fieldErrors;
  }

  private static parseErrorDetails(
    status: number,
    body: unknown
  ): { message: string; code?: string; fieldErrors?: Record<string, string[]> } {
    if (!body || typeof body !== "object") {
      return { message: `Erreur ${status} du serveur` };
    }

    const b = body as Record<string, any>;

    // 1. Format unifié AXIUMarket V1 : { success: false, error: "...", code: "...", field_errors: { ... } }
    if (b.error && typeof b.error === "string") {
      return {
        message: b.error,
        code: b.code,
        fieldErrors: b.field_errors,
      };
    }

    // 2. Format FastAPI standard : { detail: string | array }
    if (typeof b.detail === "string") {
      return { message: b.detail, code: b.code };
    }

    if (Array.isArray(b.detail)) {
      const fieldErrors: Record<string, string[]> = {};
      const messages: string[] = [];

      b.detail.forEach((err: any) => {
        if (typeof err === "string") {
          messages.push(err);
        } else if (err && typeof err === "object") {
          const loc = Array.isArray(err.loc) ? err.loc.slice(1).join(".") : "champ";
          const msg = err.msg || "Donnée invalide";
          messages.push(loc ? `${loc}: ${msg}` : msg);
          if (loc) {
            fieldErrors[loc] = fieldErrors[loc] || [];
            fieldErrors[loc].push(msg);
          }
        }
      });

      return {
        message: messages.join(", ") || "Erreur de validation des données.",
        code: "VALIDATION_ERROR",
        fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
      };
    }

    return {
      message: b.message || `Erreur ${status} du serveur`,
      code: b.code,
    };
  }

  isUnauthorized(): boolean {
    return this.status === 401;
  }

  isForbidden(): boolean {
    return this.status === 403;
  }

  isNotFound(): boolean {
    return this.status === 404;
  }

  isValidationError(): boolean {
    return this.status === 422 || this.code === "VALIDATION_ERROR";
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Normalisation de l'URL avec /api/v1
// ─────────────────────────────────────────────────────────────────────────────

function buildUrl(path: string): string {
  // S'assurer que le path commence par /api/v1
  let normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (!normalizedPath.startsWith("/api/v1")) {
    normalizedPath = `/api/v1${normalizedPath}`;
  }
  return `${API_BASE_URL}${normalizedPath}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Requêtes HTTP internes
// ─────────────────────────────────────────────────────────────────────────────

type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

interface RequestOptions {
  auth?: boolean;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let errorBody: unknown;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = { error: response.statusText, status: response.status };
    }
    throw new ApiRequestError(response.status, errorBody);
  }

  const text = await response.text();
  if (!text) return {} as T;

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}

async function requestJson<T>(
  method: HttpMethod,
  path: string,
  body?: unknown,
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

  const response = await fetch(buildUrl(path), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  return handleResponse<T>(response);
}

async function requestMultipart<T>(
  method: "POST" | "PUT" | "PATCH",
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

  const response = await fetch(buildUrl(path), {
    method,
    headers,
    body: formData,
  });

  return handleResponse<T>(response);
}

// ─────────────────────────────────────────────────────────────────────────────
// Export apiClient
// ─────────────────────────────────────────────────────────────────────────────

export const apiClient = {
  /**
   * GET sans authentification
   */
  get<T>(path: string): Promise<T> {
    return requestJson<T>("GET", path, undefined, { auth: false });
  },

  /**
   * GET avec authentification Bearer
   */
  getAuth<T>(path: string): Promise<T> {
    return requestJson<T>("GET", path, undefined, { auth: true });
  },

  /**
   * POST public sans authentification
   */
  post<T>(path: string, body?: unknown): Promise<T> {
    return requestJson<T>("POST", path, body, { auth: false });
  },

  /**
   * POST authentifié
   */
  postAuth<T>(path: string, body?: unknown): Promise<T> {
    return requestJson<T>("POST", path, body, { auth: true });
  },

  /**
   * PUT authentifié
   */
  putAuth<T>(path: string, body?: unknown): Promise<T> {
    return requestJson<T>("PUT", path, body, { auth: true });
  },

  /**
   * PATCH authentifié
   */
  patchAuth<T>(path: string, body?: unknown): Promise<T> {
    return requestJson<T>("PATCH", path, body, { auth: true });
  },

  /**
   * DELETE authentifié
   */
  deleteAuth<T>(path: string): Promise<T> {
    return requestJson<T>("DELETE", path, undefined, { auth: true });
  },

  /**
   * Upload multipart/form-data POST
   */
  postMultipartAuth<T>(path: string, formData: FormData): Promise<T> {
    return requestMultipart<T>("POST", path, formData, { auth: true });
  },

  /**
   * Upload multipart/form-data PUT
   */
  putMultipartAuth<T>(path: string, formData: FormData): Promise<T> {
    return requestMultipart<T>("PUT", path, formData, { auth: true });
  },

  /**
   * Ping de santé de l'API (/api/v1/health)
   */
  async ping(): Promise<{ ok: boolean; latencyMs: number; data?: unknown }> {
    const start = Date.now();
    try {
      const data = await requestJson<unknown>("GET", "/health", undefined, { auth: false });
      return { ok: true, latencyMs: Date.now() - start, data };
    } catch {
      return { ok: false, latencyMs: Date.now() - start };
    }
  },
};
