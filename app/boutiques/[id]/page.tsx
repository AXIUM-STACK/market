import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  buildMetaDescription,
  fetchPublicShop,
  getProductPath,
  getShopPath,
  toJsonLdHtml,
} from "@/lib/seo";
import { BoutiqueDetailClient } from "@/components/shops/BoutiqueDetailClient";

export const revalidate = 120;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const boutique = await fetchPublicShop(id);

  if (!boutique) {
    return {
      title: "Boutique introuvable",
      description: "Cette boutique n'est pas disponible sur AXIUMarket.",
      robots: { index: false, follow: false },
    };
  }

  const canonicalPath = getShopPath(boutique);
  const productsCount = boutique.products?.length ?? 0;
  const fallbackDesc = `Découvrez la vitrine de ${boutique.name}${
    productsCount > 0
      ? ` (${productsCount} article${productsCount > 1 ? "s" : ""} disponible${productsCount > 1 ? "s" : ""})`
      : ""
  } sur AXIUMarket et commandez en direct sur WhatsApp.`;
  const description = buildMetaDescription(boutique.description, fallbackDesc);

  const images = [boutique.cover_image_url, boutique.logo_url]
    .filter((u): u is string => Boolean(u))
    .map((url) => ({ url, alt: boutique.name }));
  const ogImages = images.length > 0 ? images : [DEFAULT_OG_IMAGE];

  return {
    title: `${boutique.name} — Boutique locale`,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      url: `${SITE_URL}${canonicalPath}`,
      siteName: SITE_NAME,
      title: `${boutique.name} | ${SITE_NAME}`,
      description,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: `${boutique.name} | ${SITE_NAME}`,
      description,
      images: ogImages.map((img) => img.url),
    },
  };
}

export default async function BoutiqueDetailPage({ params }: PageProps) {
  const { id } = await params;
  const boutique = await fetchPublicShop(id);

  if (!boutique) {
    const cookieStore = await cookies();
    const hasSession = cookieStore.has("axium_has_session");
    if (!hasSession) {
      notFound();
    }
    return <BoutiqueDetailClient initialBoutique={null} idOrSlug={id} />;
  }

  const canonicalUrl = `${SITE_URL}${getShopPath(boutique)}`;
  const products = boutique.products || [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Store",
        name: boutique.name,
        description: buildMetaDescription(
          boutique.description,
          `${boutique.name} sur AXIUMarket`,
          300
        ),
        url: canonicalUrl,
        ...(boutique.cover_image_url
          ? { image: boutique.cover_image_url }
          : boutique.logo_url
            ? { image: boutique.logo_url }
            : {}),
        ...(boutique.logo_url ? { logo: boutique.logo_url } : {}),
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
            name: "Boutiques",
            item: `${SITE_URL}/boutiques`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: boutique.name,
            item: canonicalUrl,
          },
        ],
      },
      ...(products.length > 0
        ? [
            {
              "@type": "ItemList",
              name: `Articles en vente chez ${boutique.name}`,
              itemListElement: products.slice(0, 20).map((p, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: p.name,
                url: `${SITE_URL}${getProductPath({
                  ...p,
                  shop_slug: boutique.slug,
                })}`,
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdHtml(jsonLd) }}
      />
      <BoutiqueDetailClient initialBoutique={boutique} idOrSlug={id} />
    </>
  );
}
