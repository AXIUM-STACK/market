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
import { tokenStorage, ApiRequestError } from "@/services/api";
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
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Récupération directe du profil complet depuis GET /api/v1/users/me
      const userProfile = await userService.getMe();
      setUser(userProfile);
      setIsAuthenticated(true);
    } catch (err) {
      if (err instanceof ApiRequestError && (err.isUnauthorized() || err.status === 401)) {
        tokenStorage.remove();
      }
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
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
    setIsAuthenticated(false);
    setUser(null);
    setError(null);
  }, []);

  const isMarchand = Boolean(user?.merchant_profile != null);
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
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
    return {
      isAuthenticated: Boolean(token),
      isLoading: false,
      user: null,
      isMarchand: false,
      isSuperAdmin: false,
      merchant: null,
      error: null,
      login: async () => {},
      logout: () => {},
      checkAuth: async () => {},
      refreshUser: async () => {},
    };
  }
  return context;
}
