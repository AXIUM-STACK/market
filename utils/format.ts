/**
 * utils/format.ts
 *
 * Utilitaires de formatage pour l'affichage des données AXIUMarket.
 */

import type { Currency, ProductStatus, Shop, ShopStatus } from "@/types/api.types";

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
    badgeClass: "badge-warning text-warning-content whitespace-nowrap inline-flex items-center",
  },
  ACTIVE: {
    label: "Active",
    badgeClass: "badge-success text-success-content whitespace-nowrap inline-flex items-center",
  },
  EXPIRING_SOON: {
    label: "Expire bientôt",
    badgeClass: "badge-warning text-warning-content whitespace-nowrap inline-flex items-center",
  },
  PAUSED: {
    label: "En pause",
    badgeClass: "badge-neutral whitespace-nowrap inline-flex items-center",
  },
  REJECTED: {
    label: "Rejetée",
    badgeClass: "badge-error text-white whitespace-nowrap inline-flex items-center",
  },
  SUSPENDED: {
    label: "Suspendue",
    badgeClass: "badge-error text-white whitespace-nowrap inline-flex items-center",
  },
  BLOCKED: {
    label: "Bloquée",
    badgeClass: "badge-error text-white whitespace-nowrap inline-flex items-center",
  },
  EXPIRED: {
    label: "Expirée",
    badgeClass: "badge-ghost whitespace-nowrap inline-flex items-center",
  },
  ARCHIVED: {
    label: "Archivée",
    badgeClass: "badge-ghost line-through opacity-60 whitespace-nowrap inline-flex items-center",
  },
};

export function getShopStatusInfo(status?: ShopStatus | string | null) {
  if (!status) {
    return {
      label: "Active",
      badgeClass: "badge-success text-success-content whitespace-nowrap inline-flex items-center",
    };
  }
  const key = String(status).toUpperCase() as ShopStatus;
  return (
    SHOP_STATUS_CONFIG[key] || {
      label: String(status),
      badgeClass: "badge-ghost whitespace-nowrap inline-flex items-center",
    }
  );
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
    badgeClass: "badge-ghost whitespace-nowrap inline-flex items-center",
  },
  ACTIVE: {
    label: "En vente",
    badgeClass: "badge-success text-success-content whitespace-nowrap inline-flex items-center",
  },
  OUT_OF_STOCK: {
    label: "Rupture de stock",
    badgeClass: "badge-warning text-warning-content whitespace-nowrap inline-flex items-center",
  },
  ARCHIVED: {
    label: "Archivé",
    badgeClass: "badge-ghost line-through opacity-60 whitespace-nowrap inline-flex items-center",
  },
};

export function getProductStatusInfo(status?: ProductStatus | string | null) {
  if (!status) {
    return {
      label: "En vente",
      badgeClass: "badge-success text-success-content whitespace-nowrap inline-flex items-center",
    };
  }
  const key = String(status).toUpperCase() as ProductStatus;
  return (
    PRODUCT_STATUS_CONFIG[key] || {
      label: String(status),
      badgeClass: "badge-ghost whitespace-nowrap inline-flex items-center",
    }
  );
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

/**
 * Calcule la date d'expiration d'une boutique en fonction des mois accordés.
 */
export function computeShopExpiration(
  shop: Shop,
  savedExpirations?: Record<string, string>
): string | null {
  // 1. Si une date exacte a été enregistrée (ex: lors de l'approbation ou du renouvellement par l'admin)
  if (savedExpirations && savedExpirations[shop.id]) {
    return savedExpirations[shop.id];
  }

  // 2. Si le backend fournit déjà expires_at
  if (shop.expires_at) {
    return shop.expires_at;
  }

  // 3. Les boutiques non approuvées ou rejetées n'ont pas de date d'expiration active
  if (shop.status === "PENDING_APPROVAL" || shop.status === "REJECTED") {
    return null;
  }

  // 4. Calcul de la date d'expiration selon le nombre de mois accordés (par défaut 6 mois)
  const months = shop.activity_months && shop.activity_months > 0 ? shop.activity_months : 6;
  const startDateStr = shop.approved_at || shop.created_at;
  if (!startDateStr) return null;

  try {
    const d = new Date(startDateStr);
    if (!isNaN(d.getTime())) {
      d.setMonth(d.getMonth() + months);
      return d.toISOString();
    }
  } catch {
    return null;
  }

  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// SLUGIFICATION & NORMALISATION URL
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Transforme n'importe quelle chaîne de texte en slug d'URL propre et valide :
 * - Décompose et retire les accents (ex: "Élégance & Café" -> "elegance-cafe")
 * - Minuscules automatiques
 * - Remplace les espaces et caractères non alphanumériques par des tirets
 * - Supprime les tirets consécutifs et les tirets en début/fin
 */
export function slugify(text: string): string {
  if (!text) return "";
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Assainit la saisie directe dans un champ slug en temps réel (à la frappe) :
 * - Convertit les accents en lettres simples (é -> e)
 * - Minuscules automatiques
 * - Remplace les caractères non autorisés et espaces par des tirets
 * - Évite les tirets consécutifs tout en laissant l'utilisateur continuer à taper
 */
export function sanitizeSlugInput(text: string): string {
  if (!text) return "";
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-");
}
