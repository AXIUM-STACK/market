"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Package, Store, Users, X } from "lucide-react";
import { produitService } from "@/services/produit.service";
import { type GlobalSearchResponse } from "@/types/api.types";
import { ProductCard } from "@/components/common/ProductCard";
import { ShopCard } from "@/components/common/ShopCard";
import { MerchantCard } from "@/components/common/MerchantCard";
import { ProductCardSkeleton, EmptyState, ErrorState } from "@/components/ui";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<"all" | "products" | "shops" | "merchants">("all");
  const [searchResults, setSearchResults] = useState<GlobalSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (prevInitialQuery !== initialQuery) {
    setPrevInitialQuery(initialQuery);
    setQuery(initialQuery);
  }

  const executeSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setSearchResults(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await produitService.search(searchTerm.trim(), 30);
      setSearchResults(data);
    } catch {
      setError("Impossible d'effectuer la recherche. Veuillez vérifier votre connexion.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialQuery.trim()) return;
    let cancelled = false;
    produitService
      .search(initialQuery.trim(), 30)
      .then((data) => {
        if (!cancelled) {
          setSearchResults(data);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Impossible d'effectuer la recherche. Veuillez vérifier votre connexion.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/recherche?q=${encodeURIComponent(query.trim())}`, { scroll: false });
      executeSearch(query.trim());
    }
  };

  const clearSearch = () => {
    setQuery("");
    setSearchResults(null);
    router.push("/recherche", { scroll: false });
  };

  const products = searchResults?.products || [];
  const shops = searchResults?.shops || [];
  const merchants = searchResults?.merchants || [];
  const totalCount = products.length + shops.length + merchants.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* En-tête */}
      <div className="border-b border-base-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
          Recherche globale
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Trouvez simultanément des articles, des boutiques ou des vendeurs sur AXIUMarket.
        </p>
      </div>

      {/* Barre de Recherche */}
      <search>
        <form onSubmit={handleSearchSubmit} className="relative max-w-2xl" role="search">
          <label htmlFor="global-search-input" className="sr-only">
            Rechercher un article, une boutique ou un vendeur
          </label>
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" aria-hidden="true" />
          <input
            id="global-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un article, une boutique ou un vendeur..."
            className="input input-bordered w-full pl-11 pr-10 rounded-2xl text-base shadow-sm focus:input-primary h-12"
            autoFocus={!initialQuery}
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content"
              aria-label="Effacer le texte"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
      </search>

      {/* Onglets Filtres */}
      {searchResults && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar border-b border-base-200">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`btn btn-sm rounded-xl text-xs font-semibold ${
              activeTab === "all" ? "btn-primary" : "btn-ghost"
            }`}
          >
            Tous les résultats ({totalCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`btn btn-sm rounded-xl text-xs font-semibold ${
              activeTab === "products" ? "btn-primary" : "btn-ghost"
            }`}
          >
            Articles ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("shops")}
            className={`btn btn-sm rounded-xl text-xs font-semibold ${
              activeTab === "shops" ? "btn-primary" : "btn-ghost"
            }`}
          >
            Boutiques ({shops.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("merchants")}
            className={`btn btn-sm rounded-xl text-xs font-semibold ${
              activeTab === "merchants" ? "btn-primary" : "btn-ghost"
            }`}
          >
            Vendeurs ({merchants.length})
          </button>
        </div>
      )}

      {/* États Erreur & Chargement */}
      {error && <ErrorState message={error} onRetry={() => executeSearch(query)} />}

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : searchResults && totalCount === 0 ? (
        <EmptyState
          title="Aucun résultat"
          description={`Aucun article, boutique ou vendeur ne correspond à "${query}".`}
          actionLabel="Effacer la recherche"
          onAction={clearSearch}
        />
      ) : searchResults ? (
        <div className="space-y-10">
          {/* Section Produits */}
          {(activeTab === "all" || activeTab === "products") && products.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-base font-bold text-base-content">
                <Package className="w-5 h-5 text-primary" />
                <h2>Articles correspondants ({products.length})</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {products.map((p) => (
                  <ProductCard key={p.id} produit={p} />
                ))}
              </div>
            </section>
          )}

          {/* Section Boutiques */}
          {(activeTab === "all" || activeTab === "shops") && shops.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-base font-bold text-base-content">
                <Store className="w-5 h-5 text-primary" />
                <h2>Boutiques ({shops.length})</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {shops.map((shop) => (
                  <ShopCard key={shop.id} boutique={shop} />
                ))}
              </div>
            </section>
          )}

          {/* Section Vendeurs */}
          {(activeTab === "all" || activeTab === "merchants") && merchants.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-base font-bold text-base-content">
                <Users className="w-5 h-5 text-primary" />
                <h2>Vendeurs ({merchants.length})</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {merchants.map((merchant) => (
                  <MerchantCard key={merchant.id} marchand={merchant} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="py-16 text-center text-base-content/50 space-y-2">
          <Search className="w-12 h-12 mx-auto opacity-30" />
          <p className="text-sm font-medium">
            Entrez un terme pour lancer la recherche sur AXIUMarket
          </p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-8"><ProductCardSkeleton /></div>}>
      <SearchContent />
    </Suspense>
  );
}
