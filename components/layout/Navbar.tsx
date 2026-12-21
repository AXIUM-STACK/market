"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  Store,
  Search,
  User,
  Heart,
  ShieldCheck,
  LayoutDashboard,
  Users,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";

export function Navbar() {
  const pathname = usePathname();
  const { isAuthenticated, isSuperAdmin, user } = useAuth();
  const { favoriteIds } = useFavorites();

  const navLinks = [
    { href: "/", label: "Accueil" },
    { href: "/produits", label: "Produits" },
    { href: "/boutiques", label: "Boutiques" },
    { href: "/marchands", label: "Vendeurs" },
  ];

  const favoritesCount = favoriteIds.size;

  return (
    <header className="sticky top-0 z-40 bg-base-100/90 backdrop-blur-md border-b border-base-200 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-xl sm:text-2xl font-black tracking-tight text-primary hover:opacity-90 transition-opacity"
        >
          <div className="w-9 h-9 rounded-xl bg-primary text-primary-content flex items-center justify-center shadow-sm">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <span className="">
            <span className="text-secondary">AXIUM</span><span className="font-light">arket</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-base-content/75 hover:text-base-content hover:bg-base-200/60"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Recherche */}
          <Link
            href="/recherche"
            className="btn btn-ghost btn-circle btn-sm sm:btn-md text-base-content/80"
            aria-label="Rechercher des produits, boutiques ou vendeurs"
          >
            <Search className="w-5 h-5" />
          </Link>

          {/* Voir les marchands */}
          <Link
            href="/marchands"
            className={`btn btn-ghost btn-circle btn-sm sm:btn-md text-base-content/80 ${
              pathname.startsWith("/marchands") ? "text-primary bg-primary/10" : ""
            }`}
            aria-label="Voir les marchands"
            title="Voir les marchands"
          >
            <Users className="w-5 h-5" />
          </Link>

          {/* Lien Admin si super admin */}
          {isAuthenticated && isSuperAdmin && (
            <Link
              href="/admin"
              className="btn btn-error btn-outline btn-xs sm:btn-sm rounded-xl gap-1 text-xs font-bold"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          {/* Espace Marchand / Connexion */}
          <Link
            href={isAuthenticated ? "/dashboard" : "/auth/login"}
            className="btn btn-primary btn-sm sm:btn-md rounded-xl gap-2 font-semibold shadow-sm ml-1"
          >
            {isAuthenticated ? (
              <>
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">Espace Marchand</span>
              </>
            ) : (
              <>
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Connexion</span>
              </>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
