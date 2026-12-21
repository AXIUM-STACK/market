import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Récupération de compte",
  description: "Réinitialisez l'accès à votre compte AXIUMarket.",
  robots: { index: false, follow: false },
};

export default function RecoverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
