"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Tag,
  X,
  Sparkles,
} from "lucide-react";
import { produitService } from "@/services/produit.service";
import { type Category, type Product } from "@/types/api.types";
import { ProductCard } from "@/components/common/ProductCard";
import { ProductCardSkeleton, EmptyState, ErrorState } from "@/components/ui";

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const categoryParam = searchParams.get("category") || searchParams.get("categorie") || "";
  const queryParam = searchParams.get("q") || "";
  const sortParam = (searchParams.get("sort") as any) || "newest";
  const inStockParam = searchParams.get("in_stock") === "true";

  const [produits, setProduits] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [sortBy, setSortBy] = useState<"newest" | "popular" | "price_asc" | "price_desc">(
    sortParam || "newest"
  );
  const [inStockOnly, setInStockOnly] = useState(inStockParam);
  const [currentPage, setCurrentPage] = useState(1);

  // Synchronisation des paramètres d'URL
  useEffect(() => {
    setSelectedCategory(categoryParam);
    setSearchQuery(queryParam);
  }, [categoryParam, queryParam]);

  // Chargement des catégories
  useEffect(() => {
    produitService
      .getCategories()
      .then((cats) => setCategories(cats))
      .catch(() => {});
  }, []);

  // Chargement des produits depuis l'API backend
  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await produitService.list({
        page: currentPage,
        limit: 16,
        category: selectedCategory || undefined,
        q: searchQuery.trim() || undefined,
        sort: sortBy,
        in_stock: inStockOnly ? true : undefined,
      });
      const unique = (data || []).filter(
        (prod, idx, arr) =>
          idx ===
          arr.findIndex(
            (p) =>
              p.id === prod.id ||
              (p.name?.trim().toLowerCase() === prod.name?.trim().toLowerCase() &&
                p.shop_id === prod.shop_id)
          )
      );
      setProduits(unique);
    } catch {
      setError("Impossible de charger les produits. Veuillez vérifier votre connexion.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [currentPage, selectedCategory, sortBy, inStockOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    loadProducts();
  };

  const handleCategoryChange = (catSlug: string) => {
    setSelectedCategory(catSlug);
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams.toString());
    if (catSlug) {
      params.set("category", catSlug);
    } else {
      params.delete("category");
      params.delete("categorie");
    }
    router.push(`/produits?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* En-tête de page */}
      <div className="border-b border-base-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
          Catalogue des produits
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Explorez les articles proposés en direct par les boutiques locales et échangez sur WhatsApp.
        </p>
      </div>

      {/* Barre d'outils : Recherche + Tri + Disponibilité */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un produit..."
            className="input input-bordered input-sm sm:input-md w-full pl-10 rounded-xl"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filtre En stock */}
          <label className="btn btn-sm rounded-xl cursor-pointer gap-2 border border-base-300">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => {
                setInStockOnly(e.target.checked);
                setCurrentPage(1);
              }}
              className="checkbox checkbox-primary checkbox-xs"
            />
            <span className="text-xs font-semibold">En stock uniquement</span>
          </label>

          {/* Tri */}
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="w-4 h-4 text-base-content/60" />
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as any);
                setCurrentPage(1);
              }}
              className="select select-bordered select-sm rounded-xl text-xs font-medium"
            >
              <option value="newest">Nouveautés</option>
              <option value="popular">Popularité</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </div>
        </div>
      </div>

      {/* Puces de Catégories */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => handleCategoryChange("")}
            className={`btn btn-xs sm:btn-sm rounded-xl text-xs font-semibold transition-all ${
              !selectedCategory ? "btn-primary" : "btn-ghost bg-base-200/60"
            }`}
          >
            Tous les rayons
          </button>
          {categories.map((cat) => {
            const isActive =
              selectedCategory === cat.slug || selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.slug || cat.id)}
                className={`btn btn-xs sm:btn-sm rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  isActive ? "btn-primary shadow-xs" : "btn-ghost bg-base-200/60"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      )}

      {/* État Erreur */}
      {error && <ErrorState message={error} onRetry={loadProducts} />}

      {/* Grille de Produits */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : produits.length === 0 ? (
        <EmptyState
          title="Aucun produit trouvé"
          description={
            searchQuery || selectedCategory
              ? "Aucun article ne correspond à vos filtres actuels."
              : "Le catalogue est vide pour le moment."
          }
          actionLabel={searchQuery || selectedCategory ? "Réinitialiser les filtres" : undefined}
          onAction={() => {
            setSearchQuery("");
            setSelectedCategory("");
            setInStockOnly(false);
            setSortBy("newest");
            router.push("/produits", { scroll: false });
          }}
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {produits.map((produit) => (
              <ProductCard key={produit.id} produit={produit} />
            ))}
          </div>

          {/* Pagination simplifiée */}
          <div className="flex items-center justify-center gap-3 pt-6 border-t border-base-200">
            <button
              type="button"
              disabled={currentPage <= 1 || loading}
              onClick={() => {
                setCurrentPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="btn btn-outline btn-sm rounded-xl gap-1 text-xs"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Précédent</span>
            </button>

            <span className="text-xs font-semibold px-2">Page {currentPage}</span>

            <button
              type="button"
              disabled={produits.length < 16 || loading}
              onClick={() => {
                setCurrentPage((p) => p + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="btn btn-outline btn-sm rounded-xl gap-1 text-xs"
            >
              <span>Suivant</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
