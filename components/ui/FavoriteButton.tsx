"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { useRouter } from "next/navigation";

interface FavoriteButtonProps {
  productId: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  showText?: boolean;
}

export function FavoriteButton({
  productId,
  size = "md",
  className = "",
  showText = false,
}: FavoriteButtonProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites();
  const [isPending, setIsPending] = useState(false);

  const active = isFavorited(productId);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      router.push("/auth/login");
      return;
    }

    if (isPending) return;

    setIsPending(true);
    try {
      await toggleFavorite(productId);
    } catch (err) {
      console.error("Erreur lors de la mise à jour des favoris:", err);
    } finally {
      setIsPending(false);
    }
  };

  const iconSizes = {
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4 sm:w-5 sm:h-5",
    lg: "w-5 h-5 sm:w-6 sm:h-6",
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className={`btn btn-circle btn-sm bg-base-100/90 hover:bg-base-100 backdrop-blur-xs border border-base-300/60 shadow-xs transition-transform active:scale-90 ${
        active ? "text-rose-500 hover:text-rose-600" : "text-base-content/60 hover:text-rose-500"
      } ${className}`.trim()}
      aria-label={active ? "Retirer des favoris" : "Ajouter aux favoris"}
      title={active ? "Retirer des favoris" : "Ajouter aux favoris"}
    >
      <Heart
        className={`${iconSizes[size]} transition-colors duration-200 ${
          active ? "fill-current" : ""
        }`}
      />
      {showText && (
        <span className="text-xs font-semibold ml-1">
          {active ? "Favori" : "Ajouter aux favoris"}
        </span>
      )}
    </button>
  );
}
