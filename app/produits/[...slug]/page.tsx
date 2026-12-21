import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  buildMetaDescription,
  fetchPublicProduct,
  fetchPublicShop,
  getProductPath,
  getShopPath,
  toJsonLdHtml,
} from "@/lib/seo";
import { formatPrice, normalizePrice } from "@/utils/format";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";

export const revalidate = 120;

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

function parseSlugParams(slug: string[]) {
  const slugArray = Array.isArray(slug) ? slug : [slug];
  const shopSlug = slugArray.length >= 2 ? slugArray[0] : null;
  const productSlug =
    slugArray.length >= 2 ? slugArray[1] : slugArray[0] || "";
  return { shopSlug, productSlug };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { shopSlug, productSlug } = parseSlugParams(slug);
  const produit = await fetchPublicProduct(shopSlug, productSlug);

  if (!produit) {
    return {
      title: "Article introuvable",
      description: "Cet article n'est pas disponible sur AXIUMarket.",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = getProductPath(produit);
  const formattedPrice = formatPrice(produit.price, produit.currency);
  const title = produit.shop_name
    ? `${produit.name} — ${produit.shop_name}`
    : produit.name;

  const fallbackDescription = `${produit.name} au prix de ${formattedPrice}${
    produit.shop_name ? ` chez ${produit.shop_name}` : ""
  }. Commandez en direct sur WhatsApp via AXIUMarket.`;

  const rawDesc =
    produit.description &&
    produit.description.trim() !== "" &&
    produit.description !== "Pas de description"
      ? `${produit.description.trim()} · ${formattedPrice}${
          produit.shop_name ? ` · ${produit.shop_name}` : ""
        }`
      : fallbackDescription;

  const description = buildMetaDescription(rawDesc, fallbackDescription);

  const productImages = (produit.images || [])
    .filter((img) => Boolean(img?.url))
    .map((img) => ({
      url: img.url,
      ...(img.width ? { width: img.width } : {}),
      ...(img.height ? { height: img.height } : {}),
      alt: img.alt_text || produit.name,
    }));

  const ogImages =
    productImages.length > 0 ? productImages : [DEFAULT_OG_IMAGE];

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      url: `${SITE_URL}${canonicalPath}`,
      siteName: SITE_NAME,
      title: `${produit.name} (${formattedPrice}) | ${SITE_NAME}`,
      description,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: `${produit.name} (${formattedPrice}) | ${SITE_NAME}`,
      description,
      images: ogImages.map((img) => img.url),
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const { shopSlug, productSlug } = parseSlugParams(slug);
  const produit = await fetchPublicProduct(shopSlug, productSlug);

  if (!produit) {
    const cookieStore = await cookies();
    const hasSession = cookieStore.has("axium_has_session");
    if (!hasSession) {
      notFound();
    }

    return (
      <ProductDetailClient
        initialProduit={null}
        initialBoutique={null}
        shopSlug={shopSlug}
        productSlug={productSlug}
      />
    );
  }

  const targetShop =
    (shopSlug && shopSlug !== "shop" ? shopSlug : null) ||
    produit.shop_slug ||
    produit.shop_id;
  const boutique = targetShop ? await fetchPublicShop(targetShop) : null;

  const canonicalUrl = `${SITE_URL}${getProductPath(produit)}`;
  const isAvailable =
    (produit.status === undefined || produit.status === "ACTIVE") &&
    (produit.stock_quantity === undefined || produit.stock_quantity > 0);
  const imageUrls = (produit.images || [])
    .map((img) => img.url)
    .filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: produit.name,
        description: buildMetaDescription(
          produit.description,
          `${produit.name} disponible sur AXIUMarket.`,
          300
        ),
        ...(imageUrls.length > 0 ? { image: imageUrls } : {}),
        sku: produit.id,
        ...(produit.category_name ? { category: produit.category_name } : {}),
        url: canonicalUrl,
        offers: {
          "@type": "Offer",
          url: canonicalUrl,
          priceCurrency: produit.currency || "CDF",
          price: normalizePrice(produit.price),
          availability: isAvailable
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          ...(boutique
            ? {
                seller: {
                  "@type": "Store",
                  name: boutique.name,
                  url: `${SITE_URL}${getShopPath(boutique)}`,
                },
              }
            : produit.shop_name
              ? {
                  seller: {
                    "@type": "Store",
                    name: produit.shop_name,
                  },
                }
              : {}),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Accueil",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Produits",
            item: `${SITE_URL}/produits`,
          },
          ...(boutique
            ? [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: boutique.name,
                  item: `${SITE_URL}${getShopPath(boutique)}`,
                },
                {
                  "@type": "ListItem",
                  position: 4,
                  name: produit.name,
                  item: canonicalUrl,
                },
              ]
            : [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: produit.name,
                  item: canonicalUrl,
                },
              ]),
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdHtml(jsonLd) }}
      />
      <ProductDetailClient
        initialProduit={produit}
        initialBoutique={boutique}
        shopSlug={shopSlug}
        productSlug={productSlug}
      />
    </>
  );
}
