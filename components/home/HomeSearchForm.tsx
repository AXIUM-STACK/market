"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function HomeSearchForm() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/recherche?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <search>
      <form
        onSubmit={handleSearch}
        className="flex flex-col sm:flex-row gap-2 pt-2 max-w-xl"
        role="search"
        aria-label="Rechercher sur AXIUMarket"
      >
        <div className="relative flex-1">
          <label htmlFor="home-search-input" className="sr-only">
            Rechercher un produit, une boutique ou un vendeur
          </label>
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
            aria-hidden="true"
          />
          <input
            id="home-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Que cherchez-vous ? (chemise, smartphone, chaussures…)"
            className="input input-bordered w-full pl-10 pr-4 text-sm rounded-xl focus:input-primary bg-base-100 h-12"
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary rounded-xl px-6 font-bold text-sm h-12 shadow-sm"
        >
          Rechercher
        </button>
      </form>
    </search>
  );
}
