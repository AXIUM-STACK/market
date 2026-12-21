import { cache } from "react";
import type {
  Category,
  Product,
  PublicMerchant,
  PublicMerchantFilters,
  PublicProductFilters,
  PublicShopFilters,
  Shop,
} from "@/types/api.types";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://market.axium.cc"
).replace(/\/+$/, "");

export const SITE_NAME = "AXIUMarket";

export const DEFAULT_TITLE =
  "AXIUMarket — Le marché de proximité en direct sur WhatsApp";

export const DEFAULT_DESCRIPTION =
  "Trouvez les articles disponibles dans les boutiques de votre ville et finalisez vos achats en direct avec les vendeurs locaux sur WhatsApp.";

export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "AXIUMarket — Le marché de proximité en direct sur WhatsApp",
};

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://axium-market-api-ziv2-puce.vercel.app"
).replace(/\/+$/, "");

async function apiFetchServer<T>(
  path: string,
  revalidate: number = 120
): Promise<T | null> {
  const normalizedPath = path.startsWith("/api/v1")
    ? path
    : `/api/v1${path.startsWith("/") ? path : `/${path}`}`;

  try {
    const res = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      headers: { Accept: "application/json" },
      next: { revalidate },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function getProductPath(
  produit: Pick<Product, "id" | "slug" | "shop_slug">
): string {
  if (produit.shop_slug && produit.slug) {
    return `/produits/${encodeURIComponent(produit.shop_slug)}/${encodeURIComponent(produit.slug)}`;
  }
  return `/produits/${encodeURIComponent(produit.slug || produit.id)}`;
}

export function getShopPath(boutique: Pick<Shop, "id" | "slug">): string {
  return `/boutiques/${encodeURIComponent(boutique.slug || boutique.id)}`;
}

export function getMerchantPath(
  marchand: Pick<PublicMerchant, "id" | "username">
): string {
  return `/marchands/${encodeURIComponent(marchand.username || marchand.id)}`;
}

export function buildMetaDescription(
  rawText?: string | null,
  fallback: string = DEFAULT_DESCRIPTION,
  maxLength: number = 158
): string {
  const cleaned = (rawText || "")
    .replace(/\s+/g, " ")
    .replace(/["<>]/g, "")
    .trim();

  const source =
    cleaned &&
    cleaned !== "Pas de description" &&
    cleaned !== "Pas encore de bio"
      ? cleaned
      : fallback;

  if (source.length <= maxLength) return source;
  return `${source.slice(0, maxLength - 1).trim()}…`;
}

export function toJsonLdHtml(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function flattenCategories(categories: Category[]): Category[] {
  const result: Category[] = [];
  for (const cat of categories) {
    result.push(cat);
    const children = cat.children || cat.subcategories || [];
    if (children.length > 0) {
      result.push(...flattenCategories(children));
    }
  }
  return result;
}

export const fetchPublicCategories = cache(async (): Promise<Category[]> => {
  const res = await apiFetchServer<Category[] | { items: Category[] }>(
    "/categories",
    300
  );
  if (!res) return [];
  return Array.isArray(res) ? res : res.items || [];
});

export async function fetchPublicProducts(
  filters: PublicProductFilters = {}
): Promise<Product[]> {
  const params = new URLSearchParams();
  if (filters.page !== undefined) params.set("page", String(filters.page));
  params.set("limit", String(filters.limit ?? 20));
  if (filters.category) params.set("category", filters.category);
  if (filters.shop) params.set("shop", filters.shop);
  if (filters.q) params.set("q", filters.q);
  if (filters.in_stock !== undefined)
    params.set("in_stock", String(filters.in_stock));
  if (filters.featured !== undefined)
    params.set("featured", String(filters.featured));
  if (filters.sort) params.set("sort", filters.sort);

  const qs = params.toString();
  const res = await apiFetchServer<Product[] | { items: Product[] }>(
    `/public/products${qs ? `?${qs}` : ""}`,
    120
  );
  if (!res) return [];
  return Array.isArray(res) ? res : res.items || [];
}

export const fetchPublicProduct = cache(
  async (
    shopSlug: string | null,
    productSlug: string
  ): Promise<Product | null> => {
    if (!productSlug) return null;

    if (shopSlug && shopSlug !== "shop") {
      const direct = await apiFetchServer<Product>(
        `/public/products/${encodeURIComponent(shopSlug)}/${encodeURIComponent(productSlug)}`,
        120
      );
      if (direct && direct.id) return direct;
    }

    const searchMatches = await fetchPublicProducts({
      q: productSlug,
      limit: 10,
    });
    const exactMatch = searchMatches.find(
      (p) => p.id === productSlug || p.slug === productSlug
    );
    if (exactMatch) {
      if (exactMatch.shop_slug && exactMatch.slug) {
        const detailed = await apiFetchServer<Product>(
          `/public/products/${encodeURIComponent(exactMatch.shop_slug)}/${encodeURIComponent(exactMatch.slug)}`,
          120
        );
        if (detailed && detailed.id) return detailed;
      }
      return exactMatch;
    }

    // Fallback pagination scan if q didn't match an ID
    const recent = await fetchPublicProducts({ page: 1, limit: 100 });
    const byIdOrSlug = recent.find(
      (p) => p.id === productSlug || p.slug === productSlug
    );
    if (byIdOrSlug) return byIdOrSlug;

    return apiFetchServer<Product>(
      `/public/products/${encodeURIComponent(productSlug)}`,
      120
    );
  }
);

export async function fetchPublicShops(
  filters: PublicShopFilters = {}
): Promise<Shop[]> {
  const params = new URLSearchParams();
  if (filters.page !== undefined) params.set("page", String(filters.page));
  params.set("limit", String(filters.limit ?? 20));
  if (filters.q) params.set("q", filters.q);
  if (filters.featured !== undefined)
    params.set("featured", String(filters.featured));
  if (filters.sort) params.set("sort", filters.sort);

  const qs = params.toString();
  const res = await apiFetchServer<Shop[] | { items: Shop[] }>(
    `/public/shops${qs ? `?${qs}` : ""}`,
    120
  );
  if (!res) return [];
  return Array.isArray(res) ? res : res.items || [];
}

export const fetchPublicShop = cache(
  async (slugOrId: string): Promise<Shop | null> => {
    if (!slugOrId) return null;

    const direct = await apiFetchServer<Shop>(
      `/public/shops/${encodeURIComponent(slugOrId)}`,
      120
    );
    if (direct && direct.id) return direct;

    const shops = await fetchPublicShops({ limit: 100 });
    const matched = shops.find(
      (s) => s.id === slugOrId || s.slug === slugOrId
    );
    if (!matched) return null;

    if (matched.slug && matched.slug !== slugOrId) {
      const bySlug = await apiFetchServer<Shop>(
        `/public/shops/${encodeURIComponent(matched.slug)}`,
        120
      );
      if (bySlug && bySlug.id) return bySlug;
    }

    return matched;
  }
);

export async function fetchPublicMerchants(
  filters: PublicMerchantFilters = {}
): Promise<PublicMerchant[]> {
  const params = new URLSearchParams();
  if (filters.page !== undefined) params.set("page", String(filters.page));
  params.set("limit", String(filters.limit ?? 20));
  if (filters.q) params.set("q", filters.q);
  if (filters.is_verified !== undefined)
    params.set("is_verified", String(filters.is_verified));
  if (filters.sort) params.set("sort", filters.sort);

  const qs = params.toString();
  const res = await apiFetchServer<
    PublicMerchant[] | { items: PublicMerchant[] }
  >(`/public/merchants${qs ? `?${qs}` : ""}`, 120);
  if (!res) return [];
  return Array.isArray(res) ? res : res.items || [];
}

export const fetchPublicMerchant = cache(
  async (idOrUsername: string): Promise<PublicMerchant | null> => {
    if (!idOrUsername) return null;
    const cleanId = idOrUsername.replace(/^@/, "");
    const direct = await apiFetchServer<PublicMerchant>(
      `/public/merchants/${encodeURIComponent(cleanId)}`,
      120
    );
    if (direct && direct.id) return direct;
    return null;
  }
);

export async function fetchAllPaginated<T>(
  fetcher: (page: number, limit: number) => Promise<T[]>,
  maxPages: number = 20,
  pageSize: number = 100
): Promise<T[]> {
  const all: T[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const batch = await fetcher(page, pageSize);
    if (!batch || batch.length === 0) break;
    all.push(...batch);
    if (batch.length < pageSize) break;
  }
  return all;
}
