import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Espace marchand",
  description: "Gérez vos boutiques et articles sur AXIUMarket.",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
