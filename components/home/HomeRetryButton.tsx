"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function HomeRetryButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      className="btn btn-error btn-sm rounded-xl text-white gap-1.5"
    >
      <RefreshCw className="w-3.5 h-3.5" />
      Réessayer
    </button>
  );
}
