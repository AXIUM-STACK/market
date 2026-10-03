"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { favoritesService } from "@/services/favorites.service";
import { useAuth } from "@/hooks/useAuth";

interface FavoritesContextType {
  favoriteIds: Set<string>;
  isLoading: boolean;
  isFavorited: (productId: string) => boolean;
  toggleFavorite: (productId: string) => Promise<boolean>;
  refreshFavorites: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const refreshFavorites = useCallback(async () => {
    if (!isAuthenticated) {
      setFavoriteIds(new Set());
      return;
    }
    setIsLoading(true);
    try {
      const ids = await favoritesService.getMyIds();
      setFavoriteIds(new Set(ids));
    } catch {
      // Ignorer
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshFavorites();
  }, [refreshFavorites]);

  const isFavorited = useCallback(
    (productId: string) => {
      return favoriteIds.has(productId);
    },
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (productId: string): Promise<boolean> => {
      if (!productId) return false;

      // Optimistic update
      const wasFavorited = favoriteIds.has(productId);
      const nextState = !wasFavorited;

      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (nextState) {
          next.add(productId);
        } else {
          next.delete(productId);
        }
        return next;
      });

      try {
        const res = await favoritesService.toggle(productId);
        if (res.is_favorited !== nextState) {
          setFavoriteIds((prev) => {
            const next = new Set(prev);
            if (res.is_favorited) {
              next.add(productId);
            } else {
              next.delete(productId);
            }
            return next;
          });
        }
        return res.is_favorited;
      } catch (err) {
        // Rollback en cas d'échec
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          if (wasFavorited) {
            next.add(productId);
          } else {
            next.delete(productId);
          }
          return next;
        });
        throw err;
      }
    },
    [favoriteIds]
  );

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        isLoading,
        isFavorited,
        toggleFavorite,
        refreshFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextType {
  const context = useContext(FavoritesContext);
  if (!context) {
    return {
      favoriteIds: new Set(),
      isLoading: false,
      isFavorited: () => false,
      toggleFavorite: async () => false,
      refreshFavorites: async () => {},
    };
  }
  return context;
}
