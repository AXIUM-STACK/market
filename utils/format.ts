/**
 * utils/format.ts
 *
 * Utilitaires de formatage pour l'affichage des données AXIUMarket.
 */

import type { Currency, ProductStatus, ShopStatus } from "@/types/api.types";

/**
 * Normalise un prix (reçu sous forme de string ou number décimal)
 */
export function normalizePrice(value: number | string | undefined | null): number {
  if (value === undefined || value === null) return 0;
  const num = typeof value === "number" ? value : parseFloat(value);
  return isNaN(num) ? 0 : num;
}

/**
 * Formate un prix avec sa devise (CDF ou USD par défaut)
 */
export function formatPrice(
  prix: number | string | undefined | null,
  currency: Currency = "CDF"
): string {
  const amount = normalizePrice(prix);

  if (currency === "USD") {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  // Pour le Franc Congolais (CDF)
  return `${amount.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} CDF`;
}

/**
 * Tronque un texte à une longueur maximum
 */
export function truncateText(text: string, maxLength: number = 100): string {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}…`;
}

/**
 * Retourne le texte d'affichage de la bio avec fallback
 */
export function formatBio(bio?: string | null): string {
  if (!bio || bio.trim() === "" || bio === "Pas encore de bio") {
    return "Aucune biographie renseignée.";
  }
  return bio;
}

/**
 * Retourne le texte de description avec fallback
 */
export function formatDescription(description?: string | null): string {
  if (!description || description.trim() === "" || description === "Pas de description") {
    return "Aucune description fournie pour le moment.";
  }
  return description;
}

/**
 * Libellés humains pour les statuts de boutiques
 */
export const SHOP_STATUS_CONFIG: Record<
  ShopStatus,
  { label: string; badgeClass: string }
> = {
  PENDING_APPROVAL: {
    label: "En attente de validation",
    badgeClass: "badge-warning text-warning-content",
  },
  ACTIVE: {
    label: "Active",
    badgeClass: "badge-success text-success-content",
  },
  PAUSED: {
    label: "En pause",
    badgeClass: "badge-neutral",
  },
  REJECTED: {
    label: "Rejetée",
    badgeClass: "badge-error text-error-content",
  },
  SUSPENDED: {
    label: "Suspendue",
    badgeClass: "badge-error",
  },
  BLOCKED: {
    label: "Bloquée",
    badgeClass: "badge-error",
  },
  EXPIRED: {
    label: "Expirée",
    badgeClass: "badge-ghost",
  },
  ARCHIVED: {
    label: "Archivée",
    badgeClass: "badge-ghost line-through opacity-60",
  },
};

export function getShopStatusInfo(status: ShopStatus) {
  return SHOP_STATUS_CONFIG[status] || {
    label: status,
    badgeClass: "badge-ghost",
  };
}

/**
 * Libellés humains pour les statuts de produits
 */
export const PRODUCT_STATUS_CONFIG: Record<
  ProductStatus,
  { label: string; badgeClass: string }
> = {
  DRAFT: {
    label: "Brouillon",
    badgeClass: "badge-ghost",
  },
  ACTIVE: {
    label: "En vente",
    badgeClass: "badge-success text-success-content",
  },
  OUT_OF_STOCK: {
    label: "Rupture de stock",
    badgeClass: "badge-warning text-warning-content",
  },
  ARCHIVED: {
    label: "Archivé",
    badgeClass: "badge-ghost line-through opacity-60",
  },
};

export function getProductStatusInfo(status: ProductStatus) {
  return PRODUCT_STATUS_CONFIG[status] || {
    label: status,
    badgeClass: "badge-ghost",
  };
}

/**
 * Formate une date ISO en format lisible en français
 */
export function formatDate(isoDate?: string | null): string {
  if (!isoDate) return "Date non renseignée";
  try {
    const d = new Date(isoDate);
    return new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "medium",
    }).format(d);
  } catch {
    return isoDate;
  }
}
