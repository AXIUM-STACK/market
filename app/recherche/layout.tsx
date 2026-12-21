import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recherche globale",
  description:
    "Recherchez simultanément des articles, des boutiques locales ou des vendeurs sur AXIUMarket.",
  robots: { index: false, follow: true },
};

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
