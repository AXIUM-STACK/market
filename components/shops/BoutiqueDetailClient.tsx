"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Store,
  ShieldCheck,
  Package,
  Calendar,
} from "lucide-react";
import { boutiqueService } from "@/services/boutique.service";
import { merchantService } from "@/services/merchant.service";
import { type Shop } from "@/types/api.types";
import { formatDescription, formatDate } from "@/utils/format";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ProductCard } from "@/components/common/ProductCard";
import { LoadingSpinner, ErrorState } from "@/components/ui";

interface BoutiqueDetailClientProps {
  initialBoutique: Shop | null;
  idOrSlug: string;
}

export function BoutiqueDetailClient({
  initialBoutique,
  idOrSlug,
}: BoutiqueDetailClientProps) {
  const router = useRouter();

  const [boutique, setBoutique] = useState<Shop | null>(initialBoutique);
  const [loading, setLoading] = useState(!initialBoutique);
  const [error, setError] = useState<string | null>(null);
  const [coverError, setCoverError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const fetchBoutiqueFallback = async (): Promise<Shop> => {
    try {
      return await boutiqueService.view(idOrSlug);
    } catch (pubErr) {
      try {
        const mShops = await merchantService.listShops();
        const match = mShops.find(
          (s) => s.id === idOrSlug || s.slug === idOrSlug
        );
        if (match) {
          return match;
        }
      } catch {
        // Ignorer
      }
      throw pubErr;
    }
  };

  const loadBoutique = async () => {
    if (!idOrSlug) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBoutiqueFallback();
      setBoutique(data);
    } catch {
      setError(
        "Impossible de trouver cette boutique ou le serveur ne répond pas."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialBoutique || !idOrSlug) return;
    let cancelled = false;

    fetchBoutiqueFallback()
      .then((data) => {
        if (!cancelled) setBoutique(data);
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            "Impossible de trouver cette boutique ou le serveur ne répond pas."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idOrSlug]);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/boutiques");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" label="Chargement de la boutique..." />
      </div>
    );
  }

  if (error || !boutique) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <ErrorState
          title="Boutique introuvable"
          message={
            error ||
            "La boutique demandée n'existe pas ou n'est plus accessible."
          }
          onRetry={loadBoutique}
        />
        <div className="text-center mt-6">
          <button
            type="button"
            onClick={handleBack}
            className="btn btn-ghost btn-sm gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux boutiques
          </button>
        </div>
      </div>
    );
  }

  const activeProducts = boutique.products || [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* Bouton Retour */}
      <div>
        <button
          type="button"
          onClick={handleBack}
          className="btn btn-ghost btn-sm rounded-xl gap-2 text-base-content/75 hover:text-base-content"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour aux boutiques</span>
        </button>
      </div>

      {/* Bannière et Profil Boutique */}
      <div className="rounded-3xl bg-base-100 border border-base-200 overflow-hidden shadow-sm">
        {/* Image de Couverture */}
        <div className="h-44 sm:h-64 w-full bg-gradient-to-r from-primary/20 via-emerald-600/10 to-base-300 relative overflow-hidden">
          {boutique.cover_image_url && !coverError ? (
            <Image
              src={boutique.cover_image_url}
              alt={`Couverture de la boutique ${boutique.name}`}
              fill
              sizes="(max-width: 1200px) 100vw, 1152px"
              loading="eager"
              fetchPriority="high"
              onError={() => setCoverError(true)}
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-base-content/20">
              <Store className="w-16 h-16 opacity-30" aria-hidden="true" />
            </div>
          )}
        </div>

        {/* En-tête avec Logo superposé */}
        <div className="p-6 sm:p-8 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 -mt-12 sm:-mt-16 mb-4">
            <div className="flex items-end gap-2 sm:gap-4">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-base-100 border-4 border-base-100 overflow-hidden shadow-md flex-shrink-0">
                {boutique.logo_url && !logoError ? (
                  <Image
                    src={boutique.logo_url}
                    alt={`Logo de ${boutique.name}`}
                    fill
                    sizes="112px"
                    onError={() => setLogoError(true)}
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                    <Store className="w-10 h-10" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="pb-1">
                <div className="flex items-center gap-1">
                  <h1 className="text-[clamp(1rem,5vw,2rem)] bg-base-200 flex items-center justify-center rounded-2xl px-1 font-black text-base-content tracking-tight">
                    {boutique.name}
                  </h1>
                  {boutique.status === "ACTIVE" && (
                    <span className="badge badge-success badge-sm gap-1">
                      <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                      <span className="hidden md:block">Active</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs text-base-content/60 mt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    Membre depuis {formatDate(boutique.created_at)}
                  </span>
                </div>
              </div>
            </div>

            {/* CTA WhatsApp Boutique */}
            {boutique.whatsapp_url && (
              <div className="w-full sm:w-auto">
                <WhatsAppButton
                  directUrl={boutique.whatsapp_url}
                  label="Échanger avec la boutique"
                  size="md"
                  fullWidth
                />
              </div>
            )}
          </div>

          {/* Description */}
          <div className="pt-4 border-t border-base-200">
            <h2 className="text-xs font-bold uppercase tracking-wider text-base-content/50 mb-1">
              À propos de cette boutique
            </h2>
            <p className="text-sm sm:text-base text-base-content/80 leading-relaxed max-w-3xl whitespace-pre-line">
              {formatDescription(boutique.description)}
            </p>
          </div>
        </div>
      </div>

      {/* Vitrine des Produits de la Boutique */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-base-200 pb-3">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 className="text-xl sm:text-2xl font-black text-base-content tracking-tight">
              Articles en vente ({activeProducts.length})
            </h2>
          </div>
        </div>

        {activeProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {activeProducts.map((p, idx) => (
              <ProductCard
                key={p.id}
                produit={{
                  ...p,
                  shop_name: boutique.name,
                  shop_slug: boutique.slug,
                }}
                priority={idx < 2}
              />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center rounded-2xl bg-base-200/50 border border-base-200 text-base-content/60 text-sm">
            Cette boutique n&apos;a pas encore d&apos;articles en vitrine pour le moment.
          </div>
        )}
      </section>
    </div>
  );
}
