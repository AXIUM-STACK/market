import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  buildMetaDescription,
  fetchPublicMerchant,
  getMerchantPath,
  toJsonLdHtml,
} from "@/lib/seo";
import { MarchandDetailClient } from "@/components/merchants/MarchandDetailClient";

export const revalidate = 120;

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const marchand = await fetchPublicMerchant(id);

  if (!marchand) {
    return {
      title: "Marchand introuvable",
      description: "Ce profil marchand n'est pas disponible sur AXIUMarket.",
      robots: { index: false, follow: false },
    };
  }

  const displayName = marchand.display_name || marchand.username;
  const canonicalPath = getMerchantPath(marchand);
  const fallbackDesc = `Découvrez le profil et les boutiques de ${displayName} (@${marchand.username}) sur AXIUMarket et échangez directement sur WhatsApp.`;
  const description = buildMetaDescription(marchand.bio, fallbackDesc);

  const images = marchand.avatar_url
    ? [{ url: marchand.avatar_url, alt: displayName }]
    : [DEFAULT_OG_IMAGE];

  return {
    title: `${displayName} (@${marchand.username}) — Vendeur`,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "profile",
      locale: "fr_FR",
      url: `${SITE_URL}${canonicalPath}`,
      siteName: SITE_NAME,
      title: `${displayName} | ${SITE_NAME}`,
      description,
      images,
    },
    twitter: {
      card: marchand.avatar_url ? "summary" : "summary_large_image",
      title: `${displayName} | ${SITE_NAME}`,
      description,
      images: images.map((img) => img.url),
    },
  };
}

export default async function MarchandProfilePage({ params }: PageProps) {
  const { id } = await params;
  const marchand = await fetchPublicMerchant(id);

  if (!marchand) {
    notFound();
  }

  const displayName = marchand.display_name || marchand.username;
  const canonicalUrl = `${SITE_URL}${getMerchantPath(marchand)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        url: canonicalUrl,
        mainEntity: {
          "@type": "Person",
          name: displayName,
          alternateName: `@${marchand.username}`,
          description: buildMetaDescription(
            marchand.bio,
            `Vendeur sur AXIUMarket`,
            300
          ),
          ...(marchand.avatar_url ? { image: marchand.avatar_url } : {}),
          url: canonicalUrl,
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
            name: "Vendeurs",
            item: `${SITE_URL}/marchands`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: displayName,
            item: canonicalUrl,
          },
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
      <MarchandDetailClient marchand={marchand} />
    </>
  );
}
