"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Package, Store, Heart, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";

export function BottomNav() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const { favoriteIds } = useFavorites();

  const navItems = [
    { href: "/", label: "Accueil", icon: Home },
    { href: "/produits", label: "Produits", icon: Package },
    {
      href: "/favoris",
      label: "Favoris",
      icon: Heart,
      badge: favoriteIds.size > 0 ? favoriteIds.size : undefined,
    },
    { href: "/boutiques", label: "Boutiques", icon: Store },
    {
      href: isAuthenticated ? "/dashboard" : "/auth/login",
      label: isAuthenticated ? "Compte" : "Connexion",
      icon: User,
    },
  ];

  return (
    <nav
      aria-label="Navigation mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-base-100/95 backdrop-blur-md border-t border-base-200 shadow-lg px-2 py-1 safe-area-bottom"
    >
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all relative ${
                isActive
                  ? "text-primary font-bold"
                  : "text-base-content/60 hover:text-base-content font-medium"
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
                {item.badge !== undefined && (
                  <span className="badge badge-primary badge-xs absolute -top-1.5 -right-2 px-1 text-[9px] font-bold">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
