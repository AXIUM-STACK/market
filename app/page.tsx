import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  SITE_NAME,
  SITE_URL,
  fetchPublicCategories,
  fetchPublicMerchants,
  fetchPublicProducts,
  fetchPublicShops,
  getProductPath,
  toJsonLdHtml,
} from "@/lib/seo";
import { ProductCard } from "@/components/common/ProductCard";
import { ShopCard } from "@/components/common/ShopCard";
import { MerchantCard } from "@/components/common/MerchantCard";
import { HomeSearchForm } from "@/components/home/HomeSearchForm";
import { HomeRetryButton } from "@/components/home/HomeRetryButton";

export const revalidate = 120;

export const metadata: Metadata = {
  title: {
    absolute: DEFAULT_TITLE,
  },
  description: DEFAULT_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default async function HomePage() {
  const [produitsRes, boutiquesRes, marchandsRes, categoriesRes] =
    await Promise.allSettled([
      fetchPublicProducts({ page: 1, limit: 8, sort: "popular" }),
      fetchPublicShops({ page: 1, limit: 6, featured: true }),
      fetchPublicMerchants({ page: 1, limit: 4, is_verified: true }),
      fetchPublicCategories(),
    ]);

  const rawProds =
    produitsRes.status === "fulfilled" ? produitsRes.value : [];
  const produits = rawProds.filter(
    (prod, idx, arr) =>
      idx ===
      arr.findIndex(
        (p) =>
          p.id === prod.id ||
          (p.name?.trim().toLowerCase() === prod.name?.trim().toLowerCase() &&
            p.shop_id === prod.shop_id)
      )
  );

  const rawBoutiques =
    boutiquesRes.status === "fulfilled" ? boutiquesRes.value : [];
  const boutiques = rawBoutiques.filter(
    (b, idx, arr) =>
      idx ===
      arr.findIndex(
        (s) =>
          s.id === b.id ||
          s.name?.trim().toLowerCase() === b.name?.trim().toLowerCase()
      )
  );

  const marchands =
    marchandsRes.status === "fulfilled" ? marchandsRes.value : [];
  const categories =
    categoriesRes.status === "fulfilled" ? categoriesRes.value : [];

  const hasError =
    produitsRes.status === "rejected" &&
    boutiquesRes.status === "rejected" &&
    marchandsRes.status === "rejected";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icons/icon-512x512.png`,
          width: 512,
          height: 512,
        },
        description: DEFAULT_DESCRIPTION,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: DEFAULT_DESCRIPTION,
        inLanguage: "fr",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/recherche?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      ...(produits.length > 0
        ? [
            {
              "@type": "ItemList",
              name: "Articles populaires du moment sur AXIUMarket",
              itemListElement: produits.map((prod, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: prod.name,
                url: `${SITE_URL}${getProductPath(prod)}`,
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdHtml(jsonLd) }}
      />

      {/* ── 1. HERO ORIENTÉ USAGE LOCAL & WHATSAPP ─────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600/10 via-primary/5 to-base-200 p-6 sm:p-10 lg:p-12 border border-base-200">
        <div className="max-w-2xl space-y-4">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-base-content tracking-tight leading-[1.15]">
            Le marché de votre ville au bout des doigts
          </h1>

          <p className="text-sm sm:text-base text-base-content/75 leading-relaxed">
            Découvrez les produits disponibles dans les boutiques locales, explorez leurs vitrines numériques et concluez directement avec le commerçant sur WhatsApp.
          </p>

          {/* Barre de Recherche Efficace */}
          <HomeSearchForm />

          {/* Rayons / Catégories */}
          {categories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 no-scrollbar">
              <span className="text-xs text-base-content/50 font-medium flex-shrink-0 mr-1">
                Rayons :
              </span>
              {categories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/produits?category=${encodeURIComponent(cat.slug || cat.id)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-base-100 hover:bg-primary/10 hover:text-primary text-base-content/80 border border-base-300/60 transition-colors capitalize flex-shrink-0 shadow-2xs"
                >
                  <Tag className="w-3 h-3 text-primary/70" aria-hidden="true" />
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── 2. MESSAGE D'ERREUR ──────────────────────────────────────── */}
      {hasError && (
        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-error/10 border border-error/20 text-error">
          <p className="text-sm font-medium">
            Impossible de contacter le serveur AXIUMarket.
          </p>
          <HomeRetryButton />
        </div>
      )}

      {/* ── 3. PRODUITS POPULAIRES EN VITRINE ────────────────────────── */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-base-content tracking-tight">
              Articles populaires du moment
            </h2>
            <p className="text-xs sm:text-sm text-base-content/60">
              Disponibles immédiatement dans les boutiques partenaires
            </p>
          </div>
          <Link
            href="/produits"
            className="btn btn-ghost btn-sm text-primary gap-1 font-bold text-xs sm:text-sm hover:bg-primary/10 rounded-xl"
          >
            <span>Voir tout le catalogue</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {produits.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {produits.map((produit, index) => (
              <ProductCard
                key={produit.id}
                produit={produit}
                priority={index < 2}
                showWhatsApp={false}
              />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center rounded-2xl bg-base-200/50 border border-base-200 text-base-content/60 text-sm">
            Aucun produit n&apos;est disponible pour le moment.
          </div>
        )}
      </section>

      {/* ── 4. BOUTIQUES EN VEDETTE ──────────────────────────────────── */}
      {boutiques.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-base-content tracking-tight">
                Boutiques recommandées
              </h2>
              <p className="text-xs sm:text-sm text-base-content/60">
                Découvrez les commerces vérifiés et leurs vitrines
              </p>
            </div>
            <Link
              href="/boutiques"
              className="btn btn-ghost btn-sm text-primary gap-1 font-bold text-xs sm:text-sm hover:bg-primary/10 rounded-xl"
            >
              <span>Toutes les boutiques</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {boutiques.map((boutique) => (
              <ShopCard key={boutique.id} boutique={boutique} />
            ))}
          </div>
        </section>
      )}

      {/* ── 5. VENDEURS DE CONFIANCE ─────────────────────────────────── */}
      {marchands.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-base-content tracking-tight">
                Vendeurs vérifiés
              </h2>
              <p className="text-xs sm:text-sm text-base-content/60">
                Contactez directement les marchands via WhatsApp
              </p>
            </div>
            <Link
              href="/marchands"
              className="btn btn-ghost btn-sm text-primary gap-1 font-bold text-xs sm:text-sm hover:bg-primary/10 rounded-xl"
            >
              <span>Découvrir les vendeurs</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {marchands.map((marchand) => (
              <MerchantCard key={marchand.id} marchand={marchand} />
            ))}
          </div>
        </section>
      )}

      {/* ── 6. BANNIÈRE APPEL À L'ACTION MARCHAND ──────────────────────── */}
      <section className="rounded-3xl bg-neutral text-neutral-content p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
        <div className="space-y-3 max-w-xl text-center md:text-left">
          <span className="badge badge-accent badge-sm font-bold uppercase tracking-wider">
            Rejoignez AXIUMarket
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Vous avez un commerce ou une activité ?
          </h2>
          <p className="text-sm sm:text-base text-neutral-content/80 leading-relaxed">
            Créez votre vitrine numérique en quelques clics, publiez vos articles et recevez vos commandes directement sur WhatsApp sans commissions intermédiaires.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <Link
            href="/auth/register"
            className="btn btn-primary btn-md rounded-xl font-bold px-6 shadow-sm"
          >
            Créer ma vitrine
          </Link>
          <Link
            href="/dashboard"
            className="btn btn-outline btn-md text-white hover:bg-white/10 rounded-xl font-medium"
          >
            Espace marchand
          </Link>
        </div>
      </section>
    </div>
  );
}
