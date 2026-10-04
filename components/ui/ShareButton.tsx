"use client";

import { useState, useEffect, useCallback } from "react";
import { Share2, Check, Loader2 } from "lucide-react";
import { type Product } from "@/types/api.types";
import {
  shareProduct,
  getProductCanonicalUrl,
  getProductMainImage,
  preloadProductImage,
} from "@/utils/share";

interface ShareButtonProps {
  produit: Product;
  variant?: "ghost" | "soft" | "outline" | "solid";
  size?: "xs" | "sm" | "md" | "lg";
  label?: string;
  className?: string;
  customUrl?: string;
}

export function ShareButton({
  produit,
  variant = "ghost",
  size = "sm",
  label,
  className = "",
  customUrl,
}: ShareButtonProps) {
  const [loading, setLoading] = useState(false);
  const [successStatus, setSuccessStatus] = useState<"shared" | "copied" | null>(null);

  const productUrl = customUrl || getProductCanonicalUrl(produit);

  // Pré-chargement automatique de l'image dès l'affichage pour garantir la synchronisation instantanée
  const warmUpMedia = useCallback(() => {
    const imageUrl = getProductMainImage(produit);
    if (imageUrl) {
      const safeBase = (produit.slug || `produit-${produit.id}`).replace(/[^a-zA-Z0-9_-]/g, "_");
      preloadProductImage(imageUrl, safeBase).catch(() => {});
    }
  }, [produit]);

  useEffect(() => {
    warmUpMedia();
  }, [warmUpMedia]);

  const handleShareClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      setLoading(true);
      // shareProduct déclenche immédiatement le partage natif du PC sans perdre le geste utilisateur
      const res = await shareProduct(produit, { customUrl: productUrl });

      if (res.success) {
        const isNative = res.method === "native-files" || res.method === "native-text";
        setSuccessStatus(isNative ? "shared" : "copied");
        setTimeout(() => setSuccessStatus(null), 2500);
      }
    } catch {
      // Ignorer les annulations de partage
    } finally {
      setLoading(false);
    }
  };

  // Tailles
  const sizeClasses = {
    xs: "btn-xs h-7 min-h-7 px-2 text-xs",
    sm: "btn-sm h-8 min-h-8 px-2.5 text-xs",
    md: "btn-md h-10 min-h-10 px-3.5 text-sm",
    lg: "btn-lg h-12 min-h-12 px-5 text-base",
  }[size];

  const iconSizes = {
    xs: "w-3.5 h-3.5",
    sm: "w-4 h-4",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  }[size];

  const variantClasses = {
    ghost:
      "btn-ghost text-base-content/70 hover:text-base-content hover:bg-base-200/80",
    soft:
      "bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 hover:border-primary/30",
    outline:
      "btn-outline border-base-300 text-base-content/80 hover:bg-base-200 hover:text-base-content",
    solid:
      "btn-primary text-white shadow-xs hover:shadow-sm",
  }[variant];

  return (
    <button
      type="button"
      onClick={handleShareClick}
      onMouseEnter={warmUpMedia}
      onTouchStart={warmUpMedia}
      disabled={loading}
      className={`btn rounded-xl transition-all duration-200 ${sizeClasses} ${variantClasses} ${className}`.trim()}
      aria-label={`Partager ${produit.name}`}
      title="Partager avec photo et informations sur WhatsApp"
    >
      {loading ? (
        <Loader2 className={`${iconSizes} animate-spin text-current`} />
      ) : successStatus ? (
        <Check className={`${iconSizes} text-success animate-in zoom-in`} />
      ) : (
        <Share2 className={`${iconSizes} transition-transform group-hover:scale-110`} />
      )}
      {label && (
        <span className="font-medium ml-1.5">
          {successStatus === "shared"
            ? "Partagé !"
            : successStatus === "copied"
            ? "Copié !"
            : label}
        </span>
      )}
    </button>
  );
}

export default ShareButton;
