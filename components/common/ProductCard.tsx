"use client";

import Link from "next/link";
import Image from "next/image";
import { type Product } from "@/types/api.types";
import { formatPrice } from "@/utils/format";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { ImageOff, Store } from "lucide-react";
import { useState } from "react";

type LegacyProduct = Product & {
  thumbnail?: Array<{ key?: string }>;
  categorie?: string;
  prix?: number | string;
};

interface ProductCardProps {
  produit: Product;
  priority?: boolean;
  showWhatsApp?: boolean;
}

export function ProductCard({
  produit,
  priority = false,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const legacy = produit as LegacyProduct;

  // Récupération de la première image canonique ou fallback
  const firstImgObj = produit.images?.[0];
  const firstImage = firstImgObj?.url || legacy.thumbnail?.[0]?.key;
  const imageAlt =
    firstImgObj?.alt_text ||
    (produit.shop_name
      ? `${produit.name} — ${produit.shop_name}`
      : produit.name);
  const isOutOfStock =
    produit.status === "OUT_OF_STOCK" ||
    (produit.stock_quantity !== undefined && produit.stock_quantity <= 0);

  // Construction du lien produit (utilise shop_slug et product_slug ou fallback ID)
  const productHref =
    produit.shop_slug && produit.slug
      ? `/produits/${encodeURIComponent(produit.shop_slug)}/${encodeURIComponent(produit.slug)}`
      : `/produits/${encodeURIComponent(produit.id)}`;

  return (
    <article className="group relative flex flex-col bg-base-100 rounded-2xl border border-base-300/80 overflow-hidden hover:border-primary/60 hover:shadow-md transition-all duration-200">
      {/* Zone Image */}
      <div className="relative aspect-[4/4] sm:aspect-[4/4.2] w-full bg-base-200/60 overflow-hidden">
        <Link href={productHref} className="relative block w-full h-full" aria-label={produit.name}>
          {firstImage && !imageError ? (
            <Image
              src={firstImage}
              alt={imageAlt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : undefined}
              onError={() => setImageError(true)}
              className="object-cover object-center group-hover:scale-[1.03] transition-transform duration-500 ease-out"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-base-content/30 p-4 text-center">
              <ImageOff className="w-8 h-8 mb-1.5 opacity-40" aria-hidden="true" />
              <span className="text-[11px] font-medium">Photo à venir</span>
            </div>
          )}
        </Link>

        {/* Bouton Favori en haut à droite */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <FavoriteButton productId={produit.id} size="sm" />
        </div>

        {/* Badge catégorie ou rupture de stock */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          {isOutOfStock ? (
            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-md bg-error text-white shadow-xs">
              Épuisé
            </span>
          ) : produit.category_name || legacy.categorie ? (
            <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-md bg-base-100/90 backdrop-blur-xs text-base-content/85 border border-base-300/60 capitalize shadow-xs">
              {produit.category_name || legacy.categorie}
            </span>
          ) : null}

          {produit.is_featured && (
            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500 text-white shadow-xs">
              En vedette
            </span>
          )}
        </div>
      </div>

      {/* Détails Produit */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1">
          {/* Nom de la Boutique */}
          {(produit.shop_name || produit.shop_slug) && (
            <Link
              href={`/boutiques/${produit.shop_slug || produit.shop_id}`}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-base-content/60 hover:text-primary transition-colors truncate max-w-full"
            >
              <Store className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{produit.shop_name || "Boutique locale"}</span>
            </Link>
          )}

          {/* Titre Produit */}
          <Link
            href={productHref}
            className="font-bold text-sm sm:text-[15px] text-base-content hover:text-primary transition-colors line-clamp-2 leading-snug block"
          >
            {produit.name}
          </Link>
        </div>

        {/* Prix */}
        <div className="pt-2.5 border-t border-base-200 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-base-content/50 block font-medium">Prix</span>
            <span className="text-sm sm:text-base font-black text-primary tabular-nums tracking-tight">
              {formatPrice(produit.price ?? legacy.prix, produit.currency)}
            </span>
          </div>

        </div>
      </div>
    </article>
  );
}
