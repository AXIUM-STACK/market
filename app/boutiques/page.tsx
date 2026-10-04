"use client";

import { useState, useEffect } from "react";
import { Search, Store, ArrowUpDown } from "lucide-react";
import { boutiqueService } from "@/services/boutique.service";
import { type Shop } from "@/types/api.types";
import { ShopCard } from "@/components/common/ShopCard";
import { ShopCardSkeleton, EmptyState, ErrorState } from "@/components/ui";

export default function BoutiquesPage() {
  const [boutiques, setBoutiques] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "popular">("newest");

  const loadBoutiques = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await boutiqueService.list({
        page: 1,
        limit: 30,
        q: searchQuery.trim() || undefined,
        sort: sortBy,
      });
      const unique = (data || []).filter(
        (shop, idx, arr) =>
          idx ===
          arr.findIndex(
            (s) =>
              s.id === shop.id ||
              s.name?.trim().toLowerCase() === shop.name?.trim().toLowerCase()
          )
      );
      setBoutiques(unique);
    } catch {
      setError("Impossible de charger les boutiques. Veuillez vérifier votre connexion.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBoutiques();
  }, [sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadBoutiques();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* En-tête */}
      <div className="border-b border-base-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
          Boutiques locales
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Découvrez les commerces partenaires, leurs vitrines en ligne et discutez en direct avec eux.
        </p>
      </div>

      {/* Recherche & Tri */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une boutique..."
            className="input input-bordered input-sm sm:input-md w-full pl-10 rounded-xl"
          />
        </form>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-base-content/60" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="select select-bordered select-sm rounded-xl text-xs font-semibold"
          >
            <option value="newest">Plus récentes</option>
            <option value="popular">Plus populaires</option>
          </select>
        </div>
      </div>

      {/* Contenu */}
      {error && <ErrorState message={error} onRetry={loadBoutiques} />}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <ShopCardSkeleton key={i} />
          ))}
        </div>
      ) : boutiques.length === 0 ? (
        <EmptyState
          title="Aucune boutique trouvée"
          description={
            searchQuery
              ? "Aucune boutique ne correspond à votre recherche."
              : "Aucune boutique n'est encore inscrite."
          }
          actionLabel={searchQuery ? "Effacer la recherche" : undefined}
          onAction={() => {
            setSearchQuery("");
            loadBoutiques();
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {boutiques.map((boutique) => (
            <ShopCard key={boutique.id} boutique={boutique} />
          ))}
        </div>
      )}
    </div>
  );
}
