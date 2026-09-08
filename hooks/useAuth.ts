/**
 * hooks/useAuth.ts
 *
 * Hook de gestion de l'authentification.
 * Utilise le token stocké dans localStorage.
 *
 * ⚠️ La validation du token (côté serveur via /user/me) est faite
 * lors de l'appel à checkAuth().
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { userService } from "@/services/user.service";
import { tokenStorage, ApiRequestError } from "@/services/api";
import type { LoginRequest, UserProfile } from "@/types/api.types";

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: UserProfile | null;
  error: string | null;
}

interface UseAuthReturn extends AuthState {
  login: (credentials: Pick<LoginRequest, "username" | "password">) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
    error: null,
  });

  const checkAuth = useCallback(async () => {
    if (!tokenStorage.get()) {
      setState((s) => ({ ...s, isAuthenticated: false, isLoading: false, user: null }));
      return;
    }

    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      const user = await userService.getProfile();
      setState({ isAuthenticated: true, isLoading: false, user, error: null });
    } catch (err) {
      if (err instanceof ApiRequestError && err.isUnauthorized()) {
        tokenStorage.remove();
      }
      setState({ isAuthenticated: false, isLoading: false, user: null, error: null });
    }
  }, []);

  // Vérifier l'auth au montage du composant
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(
    async (credentials: Pick<LoginRequest, "username" | "password">) => {
      setState((s) => ({ ...s, isLoading: true, error: null }));
      try {
        await userService.login(credentials);
        await checkAuth();
      } catch (err) {
        const message =
          err instanceof ApiRequestError
            ? `Erreur ${err.status} : identifiants incorrects`
            : "Une erreur est survenue";
        setState((s) => ({ ...s, isLoading: false, isAuthenticated: false, error: message }));
        throw err;
      }
    },
    [checkAuth]
  );

  const logout = useCallback(() => {
    userService.logout();
    setState({ isAuthenticated: false, isLoading: false, user: null, error: null });
  }, []);

  return {
    ...state,
    login,
    logout,
    checkAuth,
  };
}
