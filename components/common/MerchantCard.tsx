"use client";

import Link from "next/link";
import Image from "next/image";
import { type PublicMerchant } from "@/types/api.types";
import { formatBio } from "@/utils/format";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { User, ShieldCheck, Store } from "lucide-react";
import { useState } from "react";

interface MerchantCardProps {
  marchand: PublicMerchant;
}

export function MerchantCard({ marchand }: MerchantCardProps) {
  const [imageError, setImageError] = useState(false);
  const avatarUrl =
    marchand.avatar_url ||
    (marchand as PublicMerchant & { profile_pic?: string }).profile_pic;
  const shopsCount =
    marchand.shops_count ?? (Array.isArray(marchand.shops) ? marchand.shops.length : 0);
  const merchantHref = `/marchands/${encodeURIComponent(marchand.username || marchand.id)}`;

  return (
    <div className="flex flex-col justify-between p-5 rounded-2xl bg-base-100 border border-base-300/80 hover:border-primary/50 hover:shadow-md transition-all duration-200">
      <div>
        <div className="flex items-center gap-3.5 mb-3">
          {/* Avatar */}
          <Link
            href={merchantHref}
            className="relative w-13 h-13 rounded-full bg-base-200 overflow-hidden border-2 border-primary/20 flex-shrink-0 block"
            aria-label={marchand.display_name || marchand.username}
          >
            {avatarUrl && !imageError ? (
              <Image
                src={avatarUrl}
                alt={marchand.display_name || marchand.username}
                fill
                sizes="56px"
                loading="lazy"
                onError={() => setImageError(true)}
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                <User className="w-6 h-6" aria-hidden="true" />
              </div>
            )}
          </Link>

          <div className="min-w-0 flex-1">
            <Link
              href={merchantHref}
              className="font-bold text-base text-base-content hover:text-primary transition-colors block truncate"
            >
              {marchand.display_name || marchand.username}
            </Link>
            <span className="text-xs text-base-content/50 block truncate">
              @{marchand.username}
            </span>

            <div className="flex items-center gap-2 mt-1">
              {marchand.is_verified && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Vérifié
                </span>
              )}
              {shopsCount > 0 && (
                <span className="text-[11px] text-base-content/60 inline-flex items-center gap-1">
                  <Store className="w-3 h-3 opacity-70" />
                  {shopsCount} boutique{shopsCount > 1 ? "s" : ""}
                </span>
              )}
            </div>
          </div>
        </div>

        {marchand.bio && (
          <p className="text-xs text-base-content/70 line-clamp-2 mb-4 leading-relaxed">
            {formatBio(marchand.bio)}
          </p>
        )}
      </div>

      <div className="space-y-2 pt-3 border-t border-base-200">
        <WhatsAppButton
          directUrl={marchand.whatsapp_url}
          contact={marchand.whatsapp_number}
          message={`Bonjour ${marchand.display_name || marchand.username}, je vous contacte depuis la marketplace AXIUMarket.`}
          label="Contacter sur WhatsApp"
          size="sm"
          fullWidth
        />
        <Link
          href={merchantHref}
          className="btn btn-ghost btn-xs w-full text-base-content/70 hover:text-primary font-medium"
        >
          Voir le profil et les boutiques
        </Link>
      </div>
    </div>
  );
}
