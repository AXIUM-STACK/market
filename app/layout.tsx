import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { Navbar, BottomNav, Footer } from "@/components/layout";
import { AuthProvider } from "@/hooks/useAuth";
import { FavoritesProvider } from "@/hooks/useFavorites";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { PwaManager } from "@/components/pwa/PwaManager";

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
// Configuration Viewport & Thème PWA
// ─────────────────────────────────────────────────────────────────
export const viewport: Viewport = {
  themeColor: "#E19F00",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

// ─────────────────────────────────────────────────────────────────
// Métadonnées SEO & PWA
// ─────────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  title: {
    default: "AXIUMarket — Le marché de proximité en direct sur WhatsApp",
    template: "%s | AXIUMarket",
  },
  description:
    "Trouvez les articles disponibles dans les boutiques de votre ville et finalisez vos achats en direct avec les vendeurs locaux sur WhatsApp.",
  keywords: ["marketplace", "Kinshasa", "RDC", "boutiques", "produits", "WhatsApp", "commerce local", "PWA"],
  authors: [{ name: "AXIUMarket" }],
  applicationName: "AXIUMarket",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AXIUMarket",
  },
  formatDetection: {
    telephone: true,
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
      { url: "/logo.png" },
      { url: "/favicon.ico" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/icons/icon-192x192.png",
  },
};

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
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col antialiased bg-base-100 text-base-content font-sans">
        <QueryProvider>
          <AuthProvider>
            <FavoritesProvider>
              <Navbar />
              <main className="flex-1 pb-20 md:pb-8">{children}</main>
              <Footer />
              <BottomNav />
              <PwaManager />
            </FavoritesProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
