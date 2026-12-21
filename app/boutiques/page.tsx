import type { Metadata } from "next";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  fetchPublicShops,
  getShopPath,
  toJsonLdHtml,
} from "@/lib/seo";
import { BoutiquesListClient } from "@/components/shops/BoutiquesListClient";

export const revalidate = 120;

const PAGE_TITLE = "Boutiques locales";
const PAGE_DESCRIPTION =
  "Découvrez les commerces partenaires d'AXIUMarket, leurs vitrines numériques et échangez directement avec leurs vendeurs sur WhatsApp.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/boutiques",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: `${SITE_URL}/boutiques`,
    siteName: SITE_NAME,
    title: `${PAGE_TITLE} | ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PAGE_TITLE} | ${SITE_NAME}`,
    description: PAGE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default async function BoutiquesPage() {
  const shops = await fetchPublicShops({ page: 1, limit: 30, sort: "newest" });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${PAGE_TITLE} | ${SITE_NAME}`,
        description: PAGE_DESCRIPTION,
        url: `${SITE_URL}/boutiques`,
        inLanguage: "fr",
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
        ],
      },
      ...(shops.length > 0
        ? [
            {
              "@type": "ItemList",
              itemListElement: shops.map((shop, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: shop.name,
                url: `${SITE_URL}${getShopPath(shop)}`,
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
      <BoutiquesListClient initialShops={shops} />
    </>
  );
}
