"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, ArrowLeft, ShoppingBag } from "lucide-react";
import { favoritesService } from "@/services/favorites.service";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { type Product } from "@/types/api.types";
import { ProductCard } from "@/components/common/ProductCard";
import { ProductCardSkeleton, EmptyState, ErrorState } from "@/components/ui";

export default function FavoritesPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { favoriteIds } = useFavorites();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFavorites = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const items = await favoritesService.list(1, 50);
      setProducts(items);
    } catch {
      setError("Impossible de charger vos favoris.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      loadFavorites();
    }
  }, [isAuthenticated, authLoading]);

  // Si l'utilisateur retire un favori, filtrer la liste locale
  const visibleProducts = products.filter((p) => favoriteIds.has(p.id));

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
          <Heart className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-black text-base-content">Vos favoris</h1>
        <p className="text-sm text-base-content/70">
          Connectez-vous pour retrouver tous les articles que vous avez enregistrés et y accéder à tout moment.
        </p>
        <Link href="/auth/login" className="btn btn-primary rounded-xl px-6 font-bold">
          Se connecter
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* En-tête */}
      <div className="border-b border-base-200 pb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight flex items-center gap-2">
            <Heart className="w-7 h-7 text-rose-500 fill-current" />
            Mes favoris
          </h1>
          <p className="text-sm text-base-content/70 mt-1">
            Retrouvez tous vos articles préférés pour continuer la commande sur WhatsApp.
          </p>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={loadFavorites} />}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : visibleProducts.length === 0 ? (
        <EmptyState
          title="Aucun favori pour l'instant"
          description="Cliquez sur le cœur d'un article pour l'ajouter à vos favoris."
          actionLabel="Explorer le catalogue"
          onAction={() => (window.location.href = "/produits")}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {visibleProducts.map((p) => (
            <ProductCard key={p.id} produit={p} />
          ))}
        </div>
      )}
    </div>
  );
}
