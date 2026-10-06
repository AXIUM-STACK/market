import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

// ─────────────────────────────────────────────────────────────────
// Police Montserrat — chargée via next/font/google (zero layout shift)
// ─────────────────────────────────────────────────────────────────
const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

// ─────────────────────────────────────────────────────────────────
// Métadonnées SEO de base
// ─────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: {
    default: "AXIUMarket — Le marché de proximité en direct sur WhatsApp",
    template: "%s | AXIUMarket",
  },
  description:
    "Trouvez les articles disponibles dans les boutiques de votre ville et finalisez vos achats en direct avec les vendeurs locaux sur WhatsApp.",
  keywords: ["marketplace", "Kinshasa", "RDC", "boutiques", "produits", "WhatsApp", "commerce local"],
  authors: [{ name: "AXIUMarket" }],
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/logo.jpg" },
      { url: "/favicon.ico" },
    ],
    apple: "/logo.jpg",
    shortcut: "/logo.jpg",
  },
};

import { Navbar, BottomNav, Footer } from "@/components/layout";
import { AuthProvider } from "@/hooks/useAuth";
import { FavoritesProvider } from "@/hooks/useFavorites";
import { QueryProvider } from "@/components/providers/QueryProvider";

// ─────────────────────────────────────────────────────────────────
// Layout racine
// ─────────────────────────────────────────────────────────────────
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      data-theme="axiumarket"
      className={`${montserrat.variable} h-full`}
    >
      <body className="min-h-full flex flex-col antialiased bg-base-100 text-base-content font-sans">
        <QueryProvider>
          <AuthProvider>
            <FavoritesProvider>
              <Navbar />
              <main className="flex-1 pb-20 md:pb-8">{children}</main>
              <Footer />
              <BottomNav />
            </FavoritesProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
