"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { userService } from "@/services/user.service";
import { tokenStorage, userStorage, ApiRequestError } from "@/services/api";
import type { LoginRequest, MerchantProfile, UserProfileResponse } from "@/types/api.types";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: UserProfileResponse | null;
  isMarchand: boolean;
  isSuperAdmin: boolean;
  merchant: MerchantProfile | null;
  error: string | null;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [user, setUser] = useState<UserProfileResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    const token = tokenStorage.get();
    if (!token) {
      setIsAuthenticated(false);
      setUser(null);
      userStorage.remove();
      setIsLoading(false);
      return;
    }

    // Récupérer le cache local pour éviter toute perte de session pendant l'appel
    const cachedUser = userStorage.get<UserProfileResponse>();
    if (cachedUser) {
      setUser(cachedUser);
      setIsAuthenticated(true);
    }

    setIsLoading(true);
    setError(null);

    try {
      // Récupération directe du profil complet depuis GET /api/v1/users/me
      const userProfile = await userService.getMe();
      setUser(userProfile);
      userStorage.set(userProfile);
      setIsAuthenticated(true);
    } catch (err) {
      if (err instanceof ApiRequestError && (err.isUnauthorized() || err.status === 401)) {
        tokenStorage.remove();
        userStorage.remove();
        setIsAuthenticated(false);
        setUser(null);
      } else {
        // En cas d'erreur de réseau temporaire (502, proxy, Render spinup),
        // on maintient la session active avec le profil en cache
        if (cachedUser && tokenStorage.get()) {
          setUser(cachedUser);
          setIsAuthenticated(true);
        } else if (!tokenStorage.get()) {
          setIsAuthenticated(false);
          setUser(null);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Restauration immédiate depuis localStorage au montage côté client
    const token = tokenStorage.get();
    if (token && typeof document !== "undefined") {
      document.cookie = "axium_has_session=1; Path=/; SameSite=Lax";
    }
    const cached = userStorage.get<UserProfileResponse>();
    if (token && cached) {
      setUser(cached);
      setIsAuthenticated(true);
    }
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(
    async (credentials: LoginRequest) => {
      setIsLoading(true);
      setError(null);
      try {
        await userService.login(credentials);
        await checkAuth();
      } catch (err: any) {
        const msg = err?.message || "Identifiants incorrects";
        setError(msg);
        setIsLoading(false);
        setIsAuthenticated(false);
        throw err;
      }
    },
    [checkAuth]
  );

  const logout = useCallback(() => {
    userService.logout();
    tokenStorage.remove();
    userStorage.remove();
    setIsAuthenticated(false);
    setUser(null);
    setError(null);
  }, []);

  const roleUpper = (user?.role || "").toUpperCase();
  const isMarchand = Boolean(user?.merchant_profile != null);
  const isSuperAdmin =
    roleUpper === "SUPER_ADMIN" ||
    roleUpper === "ADMIN" ||
    Boolean((user as any)?.is_superuser) ||
    Boolean((user as any)?.is_admin);
  const merchant = user?.merchant_profile || null;

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        user,
        isMarchand,
        isSuperAdmin,
        merchant,
        error,
        login,
        logout,
        checkAuth,
        refreshUser: checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    const token = typeof window !== "undefined" ? tokenStorage.get() : null;
    const cached = typeof window !== "undefined" ? userStorage.get<UserProfileResponse>() : null;
    const roleUpper = (cached?.role || "").toUpperCase();
    return {
      isAuthenticated: Boolean(token),
      isLoading: false,
      user: cached,
      isMarchand: Boolean(cached?.merchant_profile != null),
      isSuperAdmin:
        roleUpper === "SUPER_ADMIN" ||
        roleUpper === "ADMIN" ||
        Boolean((cached as any)?.is_superuser) ||
        Boolean((cached as any)?.is_admin),
      merchant: cached?.merchant_profile || null,
      error: null,
      login: async () => {},
      logout: () => {},
      checkAuth: async () => {},
      refreshUser: async () => {},
    };
  }
  return context;
}
