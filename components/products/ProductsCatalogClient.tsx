"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { produitService } from "@/services/produit.service";
import { type Category, type Product } from "@/types/api.types";
import { ProductCard } from "@/components/common/ProductCard";
import { ProductCardSkeleton, EmptyState, ErrorState } from "@/components/ui";

type SortOption = "newest" | "popular" | "price_asc" | "price_desc";

interface ProductsCatalogClientProps {
  initialProducts: Product[];
  initialCategories: Category[];
  initialCategory: string;
  initialQuery: string;
  initialSort: SortOption;
  initialInStock: boolean;
  initialPage: number;
  activeCategoryName?: string;
  activeCategoryDescription?: string | null;
}

function deduplicateProducts(items: Product[]): Product[] {
  return (items || []).filter(
    (prod, idx, arr) =>
      idx ===
      arr.findIndex(
        (p) =>
          p.id === prod.id ||
          (p.name?.trim().toLowerCase() === prod.name?.trim().toLowerCase() &&
            p.shop_id === prod.shop_id)
      )
  );
}

export function ProductsCatalogClient({
  initialProducts,
  initialCategories,
  initialCategory,
  initialQuery,
  initialSort,
  initialInStock,
  initialPage,
  activeCategoryName,
  activeCategoryDescription,
}: ProductsCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const categoryParam =
    searchParams.get("category") ||
    searchParams.get("categorie") ||
    initialCategory;
  const queryParam = searchParams.get("q") ?? initialQuery;

  const [produits, setProduits] = useState<Product[]>(() =>
    deduplicateProducts(initialProducts)
  );
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [inStockOnly, setInStockOnly] = useState(initialInStock);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [prevUrlParams, setPrevUrlParams] = useState({
    category: categoryParam,
    query: queryParam,
  });

  if (
    prevUrlParams.category !== categoryParam ||
    prevUrlParams.query !== queryParam
  ) {
    setPrevUrlParams({ category: categoryParam, query: queryParam });
    setSelectedCategory(categoryParam);
    setSearchQuery(queryParam);
  }

  const isFirstRender = useRef(true);

  useEffect(() => {
    if (categories.length === 0) {
      produitService
        .getCategories()
        .then((cats) => setCategories(cats))
        .catch(() => {});
    }
  }, [categories.length]);

  const loadProducts = async (override?: {
    page?: number;
    category?: string;
    q?: string;
    sort?: SortOption;
    inStock?: boolean;
  }) => {
    setLoading(true);
    setError(null);
    const pageToFetch = override?.page ?? currentPage;
    const catToFetch = override?.category ?? selectedCategory;
    const qToFetch = override?.q ?? searchQuery;
    const sortToFetch = override?.sort ?? sortBy;
    const stockToFetch = override?.inStock ?? inStockOnly;

    try {
      const data = await produitService.list({
        page: pageToFetch,
        limit: 16,
        category: catToFetch || undefined,
        q: qToFetch.trim() || undefined,
        sort: sortToFetch,
        in_stock: stockToFetch ? true : undefined,
      });
      setProduits(deduplicateProducts(data));
    } catch {
      setError(
        "Impossible de charger les produits. Veuillez vérifier votre connexion."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, selectedCategory, sortBy, inStockOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    loadProducts({ page: 1 });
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
    const qs = params.toString();
    router.push(qs ? `/produits?${qs}` : "/produits", { scroll: false });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* En-tête de page */}
      <div className="border-b border-base-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
          {activeCategoryName
            ? `Catalogue — ${activeCategoryName}`
            : "Catalogue des produits"}
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          {activeCategoryDescription ||
            "Explorez les articles proposés en direct par les boutiques locales et échangez sur WhatsApp."}
        </p>
      </div>

      {/* Barre d'outils : Recherche + Tri + Disponibilité */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <search className="flex-1 max-w-md">
          <form onSubmit={handleSearchSubmit} className="relative" role="search">
            <label htmlFor="catalog-search" className="sr-only">
              Rechercher un produit dans le catalogue
            </label>
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un produit..."
              className="input input-bordered input-sm sm:input-md w-full pl-10 rounded-xl"
            />
          </form>
        </search>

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
            <ArrowUpDown
              className="w-4 h-4 text-base-content/60"
              aria-hidden="true"
            />
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setCurrentPage(1);
              }}
              aria-label="Trier les produits"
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
      {error && <ErrorState message={error} onRetry={() => loadProducts()} />}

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
          actionLabel={
            searchQuery || selectedCategory
              ? "Réinitialiser les filtres"
              : undefined
          }
          onAction={() => {
            setSearchQuery("");
            setSelectedCategory("");
            setInStockOnly(false);
            setSortBy("newest");
            setCurrentPage(1);
            router.push("/produits", { scroll: false });
          }}
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {produits.map((produit, idx) => (
              <ProductCard
                key={produit.id}
                produit={produit}
                priority={idx < 2}
              />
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

            <span className="text-xs font-semibold px-2">
              Page {currentPage}
            </span>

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
