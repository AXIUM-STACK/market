import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Créer une boutique",
  description: "Créez votre boutique en ligne sur AXIUMarket.",
  robots: { index: false, follow: false },
};

export default function CreateBoutiqueLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
