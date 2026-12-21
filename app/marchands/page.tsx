import type { Metadata } from "next";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  fetchPublicMerchants,
  getMerchantPath,
  toJsonLdHtml,
} from "@/lib/seo";
import { MarchandsListClient } from "@/components/merchants/MarchandsListClient";

export const revalidate = 120;

const PAGE_TITLE = "Vendeurs & Marchands";
const PAGE_DESCRIPTION =
  "Découvrez les marchands et vendeurs locaux sur AXIUMarket, explorez leurs boutiques et contactez-les directement sur WhatsApp.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "/marchands",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: `${SITE_URL}/marchands`,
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

export default async function MarchandsPage() {
  const merchants = await fetchPublicMerchants({
    page: 1,
    limit: 24,
    sort: "popular",
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${PAGE_TITLE} | ${SITE_NAME}`,
        description: PAGE_DESCRIPTION,
        url: `${SITE_URL}/marchands`,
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
            name: "Vendeurs & Marchands",
            item: `${SITE_URL}/marchands`,
          },
        ],
      },
      ...(merchants.length > 0
        ? [
            {
              "@type": "ItemList",
              itemListElement: merchants.map((m, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: m.display_name || m.username,
                url: `${SITE_URL}${getMerchantPath(m)}`,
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
      <MarchandsListClient initialMerchants={merchants} />
    </>
  );
}
