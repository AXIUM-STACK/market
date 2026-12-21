import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hors connexion",
  description: "Mode hors connexion AXIUMarket.",
  robots: { index: false, follow: false },
};

export default function OfflineLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
