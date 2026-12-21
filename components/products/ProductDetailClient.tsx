"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Store, Eye, Tag } from "lucide-react";
import { produitService } from "@/services/produit.service";
import { boutiqueService } from "@/services/boutique.service";
import { merchantService } from "@/services/merchant.service";
import { type Product, type Shop } from "@/types/api.types";
import {
  formatPrice,
  formatDescription,
  getProductStatusInfo,
} from "@/utils/format";
import { ImageGallery } from "@/components/common/ImageGallery";
import {
  WhatsAppButton,
  FavoriteButton,
  ShareButton,
  LoadingSpinner,
  ErrorState,
} from "@/components/ui";

interface ProductDetailClientProps {
  initialProduit: Product | null;
  initialBoutique: Shop | null;
  shopSlug: string | null;
  productSlug: string;
}

export function ProductDetailClient({
  initialProduit,
  initialBoutique,
  shopSlug,
  productSlug,
}: ProductDetailClientProps) {
  const router = useRouter();

  const [produit, setProduit] = useState<Product | null>(initialProduit);
  const [boutique, setBoutique] = useState<Shop | null>(initialBoutique);
  const [loading, setLoading] = useState(!initialProduit);
  const [error, setError] = useState<string | null>(null);
  const [shopLogoError, setShopLogoError] = useState(false);
  const viewCountIncremented = useRef(false);

  const fetchProductFallback = async (): Promise<{
    prod: Product;
    shop: Shop | null;
  }> => {
    let data: Product | null = null;

    if (shopSlug && productSlug && shopSlug !== "shop") {
      try {
        data = await produitService.getBySlug(shopSlug, productSlug);
      } catch {
        // Ignorer et tenter les fallbacks
      }
    }

    if (!data && productSlug) {
      try {
        data = await produitService.view(productSlug);
      } catch {
        // Ignorer et tenter le fallback marchand
      }
    }

    if (!data && productSlug) {
      try {
        const merchantProds = await merchantService.listProducts();
        const match = merchantProds.find(
          (p) =>
            p.slug === productSlug ||
            p.id === productSlug ||
            (shopSlug && p.slug === productSlug)
        );
        if (match) {
          data = match;
        }
      } catch {
        // Marchand non connecté ou article introuvable
      }
    }

    if (!data) {
      throw new Error("Article introuvable");
    }

    let resolvedShop: Shop | null = null;
    const targetShop =
      (shopSlug && shopSlug !== "shop" ? shopSlug : null) ||
      data?.shop_slug ||
      data?.shop_id;
    if (targetShop) {
      try {
        resolvedShop = await boutiqueService.view(targetShop);
      } catch {
        try {
          const mShops = await merchantService.listShops();
          const mShop = mShops.find(
            (s) => s.id === targetShop || s.slug === targetShop
          );
          if (mShop) resolvedShop = mShop;
        } catch {
          // Ignorer si la boutique n'est pas accessible
        }
      }
    }

    return { prod: data, shop: resolvedShop };
  };

  const loadProduct = async () => {
    if (!productSlug) return;
    setLoading(true);
    setError(null);

    try {
      const { prod, shop } = await fetchProductFallback();
      setProduit(prod);
      setBoutique(shop);

      if (prod?.id && !viewCountIncremented.current) {
        viewCountIncremented.current = true;
        produitService.incrementView(prod.id);
      }
    } catch {
      setError(
        "Impossible de trouver cet article ou le serveur ne répond pas."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialProduit) {
      if (initialProduit.id && !viewCountIncremented.current) {
        viewCountIncremented.current = true;
        produitService.incrementView(initialProduit.id);
      }
      return;
    }

    if (!productSlug) return;
    let cancelled = false;

    fetchProductFallback()
      .then(({ prod, shop }) => {
        if (cancelled) return;
        setProduit(prod);
        setBoutique(shop);
        if (prod?.id && !viewCountIncremented.current) {
          viewCountIncremented.current = true;
          produitService.incrementView(prod.id);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            "Impossible de trouver cet article ou le serveur ne répond pas."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopSlug, productSlug]);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/produits");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" label="Chargement de l'article..." />
      </div>
    );
  }

  if (error || !produit) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <ErrorState
          title="Article introuvable"
          message={
            error ||
            "L'article demandé n'existe pas ou a été retiré de la vente."
          }
          onRetry={loadProduct}
        />
        <div className="text-center mt-6">
          <button
            type="button"
            onClick={handleBack}
            className="btn btn-ghost btn-sm gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour au catalogue
          </button>
        </div>
      </div>
    );
  }

  const statusInfo = getProductStatusInfo(produit.status);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-28 md:pb-10 space-y-8">
      {/* Barre d'action supérieure */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleBack}
          className="btn btn-ghost btn-sm rounded-xl gap-2 text-base-content/75 hover:text-base-content"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </button>

        <div className="flex items-center gap-2">
          <FavoriteButton productId={produit.id} size="md" />
          <ShareButton produit={produit} size="md" variant="ghost" />
        </div>
      </div>

      {/* Contenu Principal : Galerie & Détails */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
        {/* Colonne Gauche : Galerie Photos */}
        <div>
          <ImageGallery images={produit.images || []} title={produit.name} />
        </div>

        {/* Colonne Droite : Informations Produit */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {produit.category_name && (
              <span className="badge badge-outline badge-sm text-xs font-semibold capitalize">
                <Tag className="w-3 h-3 mr-1 text-primary" aria-hidden="true" />
                {produit.category_name}
              </span>
            )}

            <span
              className={`badge badge-sm text-xs font-semibold ${statusInfo.badgeClass}`}
            >
              {statusInfo.label}
            </span>

            {produit.view_count > 0 && (
              <span className="text-xs text-base-content/50 inline-flex items-center gap-1 ml-auto">
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                {produit.view_count} vues
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight leading-tight">
            {produit.name}
          </h1>

          {/* Prix & Disponibilité */}
          <div className="p-4 rounded-2xl bg-base-200/50 border border-base-200 flex items-center justify-between">
            <div>
              <span className="text-xs text-base-content/60 block font-medium">
                Prix affiché
              </span>
              <span className="text-2xl sm:text-3xl font-black text-primary tabular-nums tracking-tight">
                {formatPrice(produit.price, produit.currency)}
              </span>
            </div>

            <div className="text-right">
              <span className="text-xs text-base-content/60 block font-medium">
                Disponible
              </span>
            </div>
          </div>

          {/* Boutons d'action : Commander (soft) & Partager */}
          <div className="hidden md:flex items-center gap-3 pt-1">
            <div className="flex-1">
              <WhatsAppButton
                directUrl={produit.whatsapp_url}
                label="Commander"
                size="lg"
                variant="soft"
                fullWidth
              />
            </div>
            <ShareButton
              produit={produit}
              size="lg"
              variant="outline"
              label="Partager"
              className="flex-shrink-0"
            />
          </div>

          {/* Fiche Boutique Vendeur */}
          {boutique && (
            <div className="p-4 rounded-2xl bg-base-100 border border-base-200 hover:border-primary/50 transition-colors space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-base-content/50 block">
                Vendu par
              </h2>
              <div className="flex items-center justify-between gap-4">
                <Link
                  href={`/boutiques/${boutique.slug || boutique.id}`}
                  className="flex items-center gap-3 min-w-0"
                >
                  <div className="relative w-12 h-12 rounded-xl bg-base-200 overflow-hidden flex-shrink-0 border border-base-300">
                    {boutique.logo_url && !shopLogoError ? (
                      <Image
                        src={boutique.logo_url}
                        alt={`Logo de la boutique ${boutique.name}`}
                        fill
                        sizes="48px"
                        onError={() => setShopLogoError(true)}
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-primary bg-primary/10">
                        <Store className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-base-content hover:text-primary transition-colors truncate">
                      {boutique.name}
                    </p>
                    <p className="text-xs text-base-content/60 truncate">
                      {boutique.description || "Boutique locale partenaire"}
                    </p>
                  </div>
                </Link>

                <Link
                  href={`/boutiques/${boutique.slug || boutique.id}`}
                  className="btn btn-outline btn-xs rounded-lg text-xs"
                >
                  Visiter
                </Link>
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2 pt-2 border-t border-base-200">
            <h2 className="text-xs font-bold uppercase tracking-wider text-base-content/50">
              Description de l&apos;article
            </h2>
            <div className="text-sm text-base-content/80 whitespace-pre-line leading-relaxed">
              {formatDescription(produit.description)}
            </div>
          </div>
        </div>
      </div>

      {/* Barre Sticky Mobile pour le CTA WhatsApp & Partage */}
      <div className="md:hidden fixed bottom-14 left-0 right-0 z-40 bg-base-100/95 backdrop-blur-md p-3 border-t border-base-200 shadow-xl flex items-center gap-2">
        <div className="flex-1 min-w-0">
          <WhatsAppButton
            directUrl={produit.whatsapp_url}
            label="Commander"
            size="md"
            variant="soft"
            fullWidth
          />
        </div>
        <ShareButton
          produit={produit}
          size="md"
          variant="outline"
          className="rounded-xl flex-shrink-0"
        />
      </div>
    </div>
  );
}
