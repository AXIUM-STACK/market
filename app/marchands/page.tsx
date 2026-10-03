"use client";

import { useState, useEffect } from "react";
import { Search, Users, ShieldCheck, ArrowUpDown } from "lucide-react";
import { marchandService } from "@/services/marchand.service";
import { type PublicMerchant } from "@/types/api.types";
import { MerchantCard } from "@/components/common/MerchantCard";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui";

export default function MarchandsPage() {
  const [marchands, setMarchands] = useState<PublicMerchant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "popular" | "name">("popular");

  const loadMerchants = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await marchandService.list({
        page: 1,
        limit: 24,
        q: searchQuery.trim() || undefined,
        is_verified: onlyVerified ? true : undefined,
        sort: sortBy,
      });
      setMarchands(data);
    } catch {
      setError("Impossible de charger les marchands. Veuillez vérifier votre connexion.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMerchants();
  }, [sortBy, onlyVerified]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadMerchants();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      {/* En-tête */}
      <div className="border-b border-base-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
          Vendeurs & Marchands
        </h1>
        <p className="text-sm text-base-content/70 mt-1">
          Découvrez les marchands de proximité, consultez leurs boutiques et échangez directement avec eux sur WhatsApp.
        </p>
      </div>

      {/* Barre d'outils : Recherche + Filtre vérifié + Tri */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom ou identifiant..."
            className="input input-bordered input-sm sm:input-md w-full pl-10 rounded-xl"
          />
        </form>

        <div className="flex items-center gap-3">
          <label className="btn btn-sm rounded-xl cursor-pointer gap-2 border border-base-300">
            <input
              type="checkbox"
              checked={onlyVerified}
              onChange={(e) => setOnlyVerified(e.target.checked)}
              className="checkbox checkbox-success checkbox-xs"
            />
            <span className="text-xs font-semibold">Vérifiés uniquement</span>
          </label>

          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="w-4 h-4 text-base-content/60" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="select select-bordered select-sm rounded-xl text-xs font-semibold"
            >
              <option value="popular">Popularité</option>
              <option value="newest">Plus récents</option>
              <option value="name">Nom alphabétique</option>
            </select>
          </div>
        </div>
      </div>

      {/* État Erreur */}
      {error && <ErrorState message={error} onRetry={loadMerchants} />}

      {/* Grille */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="p-5 rounded-2xl bg-base-100 border border-base-200 space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : marchands.length === 0 ? (
        <EmptyState
          title="Aucun marchand trouvé"
          description={
            searchQuery
              ? "Aucun vendeur ne correspond à votre recherche."
              : "Aucun marchand n'est encore inscrit."
          }
          actionLabel={searchQuery ? "Effacer la recherche" : undefined}
          onAction={() => {
            setSearchQuery("");
            loadMerchants();
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {marchands.map((marchand) => (
            <MerchantCard key={marchand.id} marchand={marchand} />
          ))}
        </div>
      )}
    </div>
  );
}
