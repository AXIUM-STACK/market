"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Store,
  Package,
  Users,
  ArrowRight,
  Tag,
  RefreshCw,
  Sparkles,
  ShoppingBag,
  ShieldCheck,
} from "lucide-react";
import { produitService } from "@/services/produit.service";
import { boutiqueService } from "@/services/boutique.service";
import { marchandService } from "@/services/marchand.service";
import { type Product, type Shop, type PublicMerchant, type Category } from "@/types/api.types";
import { ProductCard } from "@/components/common/ProductCard";
import { ShopCard } from "@/components/common/ShopCard";
import { MerchantCard } from "@/components/common/MerchantCard";
import { ProductCardSkeleton, ShopCardSkeleton, Skeleton } from "@/components/ui";

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const [produits, setProduits] = useState<Product[]>([]);
  const [boutiques, setBoutiques] = useState<Shop[]>([]);
  const [marchands, setMarchands] = useState<PublicMerchant[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [produitsRes, boutiquesRes, marchandsRes, categoriesRes] = await Promise.allSettled([
        produitService.list({ page: 1, limit: 8, sort: "popular" }),
        boutiqueService.list({ page: 1, limit: 6, featured: true }),
        marchandService.list({ page: 1, limit: 4, is_verified: true }),
        produitService.getCategories(),
      ]);

      if (produitsRes.status === "fulfilled") {
        const rawProds = produitsRes.value || [];
        const uniqueProds = rawProds.filter(
          (prod, idx, arr) =>
            idx ===
            arr.findIndex(
              (p) =>
                p.id === prod.id ||
                (p.name?.trim().toLowerCase() === prod.name?.trim().toLowerCase() &&
                  p.shop_id === prod.shop_id)
            )
        );
        setProduits(uniqueProds);
      }
      if (boutiquesRes.status === "fulfilled") {
        const rawBoutiques = boutiquesRes.value || [];
        const uniqueBoutiques = rawBoutiques.filter(
          (b, idx, arr) =>
            idx ===
            arr.findIndex(
              (s) =>
                s.id === b.id ||
                s.name?.trim().toLowerCase() === b.name?.trim().toLowerCase()
            )
        );
        setBoutiques(uniqueBoutiques);
      }
      if (marchandsRes.status === "fulfilled") {
        setMarchands(marchandsRes.value);
      }
      if (categoriesRes.status === "fulfilled") {
        setCategories(categoriesRes.value);
      }

      if (
        produitsRes.status === "rejected" &&
        boutiquesRes.status === "rejected" &&
        marchandsRes.status === "rejected"
      ) {
        setError("Impossible de contacter le serveur AXIUMarket.");
      }
    } catch {
      setError("Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/recherche?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12">
      {/* ── 1. HERO ORIENTÉ USAGE LOCAL & WHATSAPP ─────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600/10 via-primary/5 to-base-200 p-6 sm:p-10 lg:p-12 border border-base-200">
        <div className="max-w-2xl space-y-4">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-base-content tracking-tight leading-[1.15]">
            Le marché de votre ville au bout des doigts
          </h1>

          <p className="text-sm sm:text-base text-base-content/75 leading-relaxed">
            Découvrez les produits disponibles dans les boutiques locales, explorez leurs vitrines numériques et concluez directement avec le commerçant sur WhatsApp.
          </p>

          {/* Barre de Recherche Efficace */}
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 pt-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Que cherchez-vous ? (chemise, smartphone, chaussures…)"
                className="input input-bordered w-full pl-10 pr-4 text-sm rounded-xl focus:input-primary bg-base-100 h-12"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary rounded-xl px-6 font-bold text-sm h-12 shadow-sm"
            >
              Rechercher
            </button>
          </form>

          {/* Rayons / Catégories */}
          {loading ? (
            <div className="flex gap-2 overflow-x-auto pb-1 pt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-24 rounded-lg flex-shrink-0" />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 no-scrollbar">
              <span className="text-xs text-base-content/50 font-medium flex-shrink-0 mr-1">
                Rayons :
              </span>
              {categories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/produits?category=${encodeURIComponent(cat.slug || cat.id)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-base-100 hover:bg-primary/10 hover:text-primary text-base-content/80 border border-base-300/60 transition-colors capitalize flex-shrink-0 shadow-2xs"
                >
                  <Tag className="w-3 h-3 text-primary/70" />
                  {cat.name}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* ── 2. MESSAGE D'ERREUR ──────────────────────────────────────── */}
      {error && (
        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-error/10 border border-error/20 text-error">
          <p className="text-sm font-medium">{error}</p>
          <button
            onClick={fetchData}
            className="btn btn-error btn-sm rounded-xl text-white gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Réessayer
          </button>
        </div>
      )}

      {/* ── 3. PRODUITS POPULAIRES EN VITRINE ────────────────────────── */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-base-content tracking-tight">
              Articles populaires du moment
            </h2>
            <p className="text-xs sm:text-sm text-base-content/60">
              Disponibles immédiatement dans les boutiques partenaires
            </p>
          </div>
          <Link
            href="/produits"
            className="btn btn-ghost btn-sm text-primary gap-1 font-bold text-xs sm:text-sm hover:bg-primary/10 rounded-xl"
          >
            <span>Voir tout le catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : produits.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {produits.map((produit) => (
              <ProductCard
                key={produit.id}
                produit={produit}
                showWhatsApp={false}
              />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center rounded-2xl bg-base-200/50 border border-base-200 text-base-content/60 text-sm">
            Aucun produit n&apos;est disponible pour le moment.
          </div>
        )}
      </section>

      {/* ── 4. BOUTIQUES EN VEDETTE ──────────────────────────────────── */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-base-content tracking-tight">
              Boutiques recommandées
            </h2>
            <p className="text-xs sm:text-sm text-base-content/60">
              Découvrez les commerces vérifiés et leurs vitrines
            </p>
          </div>
          <Link
            href="/boutiques"
            className="btn btn-ghost btn-sm text-primary gap-1 font-bold text-xs sm:text-sm hover:bg-primary/10 rounded-xl"
          >
            <span>Toutes les boutiques</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <ShopCardSkeleton key={i} />
            ))}
          </div>
        ) : boutiques.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {boutiques.map((boutique) => (
              <ShopCard key={boutique.id} boutique={boutique} />
            ))}
          </div>
        ) : null}
      </section>

      {/* ── 5. VENDEURS DE CONFIANCE ─────────────────────────────────── */}
      {marchands.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-base-content tracking-tight">
                Vendeurs vérifiés
              </h2>
              <p className="text-xs sm:text-sm text-base-content/60">
                Contactez directement les marchands via WhatsApp
              </p>
            </div>
            <Link
              href="/marchands"
              className="btn btn-ghost btn-sm text-primary gap-1 font-bold text-xs sm:text-sm hover:bg-primary/10 rounded-xl"
            >
              <span>Découvrir les vendeurs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {marchands.map((marchand) => (
              <MerchantCard key={marchand.id} marchand={marchand} />
            ))}
          </div>
        </section>
      )}

      {/* ── 6. BANNIÈRE APPEL À L'ACTION MARCHAND ──────────────────────── */}
      <section className="rounded-3xl bg-neutral text-neutral-content p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
        <div className="space-y-3 max-w-xl text-center md:text-left">
          <span className="badge badge-accent badge-sm font-bold uppercase tracking-wider">
            Rejoignez AXIUMarket
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Vous avez un commerce ou une activité ?
          </h2>
          <p className="text-sm sm:text-base text-neutral-content/80 leading-relaxed">
            Créez votre vitrine numérique en quelques clics, publiez vos articles et recevez vos commandes directement sur WhatsApp sans commissions intermédiaires.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <Link
            href="/auth/register"
            className="btn btn-primary btn-md rounded-xl font-bold px-6 shadow-sm"
          >
            Créer ma vitrine
          </Link>
          <Link
            href="/dashboard"
            className="btn btn-outline btn-md text-white hover:bg-white/10 rounded-xl font-medium"
          >
            Espace marchand
          </Link>
        </div>
      </section>
    </div>
  );
}
