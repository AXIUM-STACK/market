import type { MetadataRoute } from "next";
import {
  SITE_URL,
  fetchAllPaginated,
  fetchPublicCategories,
  fetchPublicMerchants,
  fetchPublicProducts,
  fetchPublicShops,
  flattenCategories,
  getMerchantPath,
  getProductPath,
  getShopPath,
} from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/produits`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/boutiques`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/marchands`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];

  const [productsRes, shopsRes, merchantsRes, categoriesRes] =
    await Promise.allSettled([
      fetchAllPaginated((page, limit) =>
        fetchPublicProducts({ page, limit, sort: "newest" })
      ),
      fetchAllPaginated((page, limit) =>
        fetchPublicShops({ page, limit, sort: "newest" })
      ),
      fetchAllPaginated((page, limit) =>
        fetchPublicMerchants({ page, limit, sort: "popular" })
      ),
      fetchPublicCategories(),
    ]);

  const products =
    productsRes.status === "fulfilled" ? productsRes.value : [];
  const shops = shopsRes.status === "fulfilled" ? shopsRes.value : [];
  const merchants =
    merchantsRes.status === "fulfilled" ? merchantsRes.value : [];
  const categories =
    categoriesRes.status === "fulfilled"
      ? flattenCategories(categoriesRes.value)
      : [];

  const categoryEntries: MetadataRoute.Sitemap = categories
    .filter((cat) => cat.is_active !== false && Boolean(cat.slug || cat.id))
    .map((cat) => ({
      url: `${SITE_URL}/produits?category=${encodeURIComponent(cat.slug || cat.id)}`,
      lastModified: cat.updated_at ? new Date(cat.updated_at) : now,
      changeFrequency: "daily",
      priority: 0.75,
    }));

  const seenProductUrls = new Set<string>();
  const productEntries: MetadataRoute.Sitemap = [];
  for (const product of products) {
    const url = `${SITE_URL}${getProductPath(product)}`;
    if (seenProductUrls.has(url)) continue;
    seenProductUrls.add(url);

    const images = (product.images || [])
      .map((img) => img.url)
      .filter((u): u is string => Boolean(u && /^https?:\/\//i.test(u)));

    productEntries.push({
      url,
      lastModified: product.updated_at
        ? new Date(product.updated_at)
        : product.created_at
          ? new Date(product.created_at)
          : now,
      changeFrequency: "daily",
      priority: 0.8,
      ...(images.length > 0 ? { images } : {}),
    });
  }

  const seenShopUrls = new Set<string>();
  const shopEntries: MetadataRoute.Sitemap = [];
  for (const shop of shops) {
    const url = `${SITE_URL}${getShopPath(shop)}`;
    if (seenShopUrls.has(url)) continue;
    seenShopUrls.add(url);

    const shopImages = [shop.cover_image_url, shop.logo_url].filter(
      (u): u is string => Boolean(u && /^https?:\/\//i.test(u))
    );

    shopEntries.push({
      url,
      lastModified: shop.updated_at
        ? new Date(shop.updated_at)
        : shop.created_at
          ? new Date(shop.created_at)
          : now,
      changeFrequency: "daily",
      priority: 0.8,
      ...(shopImages.length > 0 ? { images: shopImages } : {}),
    });
  }

  const seenMerchantUrls = new Set<string>();
  const merchantEntries: MetadataRoute.Sitemap = [];
  for (const merchant of merchants) {
    const url = `${SITE_URL}${getMerchantPath(merchant)}`;
    if (seenMerchantUrls.has(url)) continue;
    seenMerchantUrls.add(url);

    const avatar = merchant.avatar_url;
    merchantEntries.push({
      url,
      lastModified: merchant.created_at
        ? new Date(merchant.created_at)
        : now,
      changeFrequency: "weekly",
      priority: 0.7,
      ...(avatar && /^https?:\/\//i.test(avatar) ? { images: [avatar] } : {}),
    });
  }

  return [
    ...staticRoutes,
    ...categoryEntries,
    ...shopEntries,
    ...productEntries,
    ...merchantEntries,
  ];
}
