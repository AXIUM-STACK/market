import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mes favoris",
  description: "Consultez vos articles enregistrés sur AXIUMarket.",
  robots: { index: false, follow: false },
};

export default function FavoritesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
