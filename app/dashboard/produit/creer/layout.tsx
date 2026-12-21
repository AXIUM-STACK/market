import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ajouter un article",
  description: "Publiez un nouvel article dans votre boutique AXIUMarket.",
  robots: { index: false, follow: false },
};

export default function CreateProduitLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
