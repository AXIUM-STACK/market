import type { Metadata } from "next";
import { Suspense } from "react";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  buildMetaDescription,
  fetchPublicCategories,
  fetchPublicProducts,
  flattenCategories,
  getProductPath,
  toJsonLdHtml,
} from "@/lib/seo";
import { ProductsCatalogClient } from "@/components/products/ProductsCatalogClient";
import { ProductCardSkeleton } from "@/components/ui";

export const revalidate = 120;

type SortOption = "newest" | "popular" | "price_asc" | "price_desc";

type SearchParamsInput = {
  category?: string | string[];
  categorie?: string | string[];
  q?: string | string[];
  sort?: string | string[];
  in_stock?: string | string[];
  page?: string | string[];
};

function firstParam(val?: string | string[]): string {
  if (Array.isArray(val)) return val[0] || "";
  return val || "";
}

function normalizeSort(val: string): SortOption {
  if (
    val === "newest" ||
    val === "popular" ||
    val === "price_asc" ||
    val === "price_desc"
  ) {
    return val;
  }
  return "newest";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const category = firstParam(sp.category) || firstParam(sp.categorie);
  const query = firstParam(sp.q).trim();

  const categories = await fetchPublicCategories();
  const flatCategories = flattenCategories(categories);
  const matchedCategory = category
    ? flatCategories.find((c) => c.slug === category || c.id === category)
    : undefined;

  if (query) {
    return {
      title: `Recherche « ${query} » dans les produits`,
      description: `Résultats de recherche pour « ${query} » sur le catalogue AXIUMarket.`,
      alternates: { canonical: "/produits" },
      robots: { index: false, follow: true },
    };
  }

  if (matchedCategory) {
    const title = `${matchedCategory.name} — Catalogue des produits`;
    const description = buildMetaDescription(
      matchedCategory.description,
      `Découvrez les articles ${matchedCategory.name} disponibles dans les boutiques locales sur AXIUMarket et commandez en direct sur WhatsApp.`
    );
    const canonical = `/produits?category=${encodeURIComponent(matchedCategory.slug || matchedCategory.id)}`;

    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        type: "website",
        locale: "fr_FR",
        url: `${SITE_URL}${canonical}`,
        siteName: SITE_NAME,
        title: `${title} | ${SITE_NAME}`,
        description,
        images: [DEFAULT_OG_IMAGE],
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | ${SITE_NAME}`,
        description,
        images: [DEFAULT_OG_IMAGE.url],
      },
    };
  }

  const title = "Catalogue des produits";
  const description =
    "Explorez les articles proposés en direct par les boutiques locales partenaires d'AXIUMarket et commandez sur WhatsApp.";

  return {
    title,
    description,
    alternates: { canonical: "/produits" },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      url: `${SITE_URL}/produits`,
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsInput>;
}) {
  const sp = await searchParams;
  const category = firstParam(sp.category) || firstParam(sp.categorie);
  const query = firstParam(sp.q);
  const sort = normalizeSort(firstParam(sp.sort));
  const inStock = firstParam(sp.in_stock) === "true";
  const rawPage = parseInt(firstParam(sp.page), 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const [products, categories] = await Promise.all([
    fetchPublicProducts({
      page,
      limit: 16,
      category: category || undefined,
      q: query.trim() || undefined,
      sort,
      in_stock: inStock ? true : undefined,
    }),
    fetchPublicCategories(),
  ]);

  const flatCategories = flattenCategories(categories);
  const matchedCategory = category
    ? flatCategories.find((c) => c.slug === category || c.id === category)
    : undefined;

  const breadcrumbItems = [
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
    ...(matchedCategory
      ? [
          {
            "@type": "ListItem",
            position: 3,
            name: matchedCategory.name,
            item: `${SITE_URL}/produits?category=${encodeURIComponent(matchedCategory.slug || matchedCategory.id)}`,
          },
        ]
      : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: matchedCategory
          ? `${matchedCategory.name} — Catalogue des produits | ${SITE_NAME}`
          : `Catalogue des produits | ${SITE_NAME}`,
        url: matchedCategory
          ? `${SITE_URL}/produits?category=${encodeURIComponent(matchedCategory.slug || matchedCategory.id)}`
          : `${SITE_URL}/produits`,
        inLanguage: "fr",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbItems,
      },
      ...(products.length > 0
        ? [
            {
              "@type": "ItemList",
              itemListElement: products.map((prod, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: prod.name,
                url: `${SITE_URL}${getProductPath(prod)}`,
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
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          </div>
        }
      >
        <ProductsCatalogClient
          initialProducts={products}
          initialCategories={categories}
          initialCategory={category}
          initialQuery={query}
          initialSort={sort}
          initialInStock={inStock}
          initialPage={page}
          activeCategoryName={matchedCategory?.name}
          activeCategoryDescription={matchedCategory?.description}
        />
      </Suspense>
    </>
  );
}
