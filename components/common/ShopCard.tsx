"use client";

import Link from "next/link";
import Image from "next/image";
import { type Shop } from "@/types/api.types";
import { formatDescription } from "@/utils/format";
import { Store, ChevronRight } from "lucide-react";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { useState } from "react";

interface ShopCardProps {
  boutique: Shop;
}

export function ShopCard({ boutique }: ShopCardProps) {
  const [logoError, setLogoError] = useState(false);
  const logoUrl =
    boutique.logo_url || (boutique as Shop & { thumbnail?: string }).thumbnail;
  const shopHref = `/boutiques/${encodeURIComponent(boutique.slug || boutique.id)}`;

  return (
    <div className="group relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-base-100 border border-base-300/80 hover:border-primary/60 hover:shadow-md transition-all duration-200">
      <div>
        <div className="flex items-start gap-4">
          {/* Logo / Vignette */}
          <Link
            href={shopHref}
            className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-base-200 overflow-hidden flex-shrink-0 border border-base-300/50 block"
            aria-label={boutique.name}
          >
            {logoUrl && !logoError ? (
              <Image
                src={logoUrl}
                alt={`Logo de la boutique ${boutique.name}`}
                fill
                sizes="64px"
                loading="lazy"
                onError={() => setLogoError(true)}
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary/70 bg-primary/10">
                <Store className="w-6 h-6" aria-hidden="true" />
              </div>
            )}
          </Link>

          {/* Détails Boutique */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <Link
                href={shopHref}
                className="font-bold text-base text-base-content group-hover:text-primary transition-colors truncate block"
              >
                {boutique.name}
              </Link>
              <Link href={shopHref} aria-label={`Voir la boutique ${boutique.name}`}>
                <ChevronRight className="w-4 h-4 text-base-content/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all flex-shrink-0" />
              </Link>
            </div>

            <p className="text-xs sm:text-sm text-base-content/70 line-clamp-2 mt-1 leading-relaxed">
              {formatDescription(boutique.description)}
            </p>
          </div>
        </div>

        {/* Badges statut & vedette */}
        {/* <div className="mt-3 flex items-center gap-2">
          {boutique.status && boutique.status !== "ACTIVE" && (
            <span className={`badge badge-xs text-[10px] font-semibold ${statusInfo.badgeClass}`}>
              {statusInfo.label}
            </span>
          )}

          {boutique.is_featured && (
            <span className="badge badge-warning badge-xs text-[10px] font-semibold text-warning-content">
              Vitrine officielle
            </span>
          )}
        </div> */}
      </div>

      {/* Action WhatsApp & Visite */}
      <div className="mt-4 pt-3 border-t border-base-200 flex items-center justify-between gap-2">
        <Link
          href={shopHref}
          className="text-xs font-semibold text-base-content/70 hover:text-primary transition-colors"
        >
          Voir les produits
        </Link>

        {boutique.whatsapp_url ? (
          <WhatsAppButton
            directUrl={boutique.whatsapp_url}
            label="Discuter"
            size="xs"
            className="rounded-lg px-2.5 py-1 text-xs"
          />
        ) : null}
      </div>
    </div>
  );
}
