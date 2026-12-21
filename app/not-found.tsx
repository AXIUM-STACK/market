import type { Metadata } from "next";
import Link from "next/link";
import { Home, Search, ShoppingBag, Store } from "lucide-react";

export const metadata: Metadata = {
  title: "Page introuvable (404)",
  description:
    "La page que vous recherchez n'existe pas ou n'est plus disponible sur AXIUMarket.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-14">
      <div className="max-w-lg w-full text-center space-y-6 bg-base-100 p-8 sm:p-10 rounded-3xl border border-base-200 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto font-black text-2xl">
          404
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
            Page introuvable
          </h1>
          <p className="text-sm text-base-content/70 leading-relaxed">
            L&apos;article, la boutique ou la page demandée n&apos;existe pas ou a été retirée du catalogue.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="btn btn-primary rounded-xl font-bold gap-2 w-full sm:w-auto"
          >
            <Home className="w-4 h-4" />
            <span>Retour à l&apos;accueil</span>
          </Link>
          <Link
            href="/produits"
            className="btn btn-outline rounded-xl font-semibold gap-2 w-full sm:w-auto"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Voir le catalogue</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-base-200 flex items-center justify-center gap-5 text-xs font-semibold text-base-content/70">
          <Link href="/boutiques" className="hover:text-primary inline-flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5" />
            <span>Boutiques</span>
          </Link>
          <Link href="/recherche" className="hover:text-primary inline-flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5" />
            <span>Rechercher</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
