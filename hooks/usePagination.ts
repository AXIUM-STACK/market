/**
 * hooks/usePagination.ts
 *
 * Hook générique de gestion de la pagination.
 * Compatible avec les paramètres page/size de l'API AXIUMarket.
 *
 * Contraintes API (source OpenAPI) :
 * - page : min 1, default 1
 * - size : min 1, max 20, default 5
 */

"use client";

import { useState } from "react";
import type { PaginationParams } from "@/types/api.types";

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 5;
const MIN_PAGE = 1;
const MIN_SIZE = 1;
const MAX_SIZE = 20;

interface UsePaginationReturn {
  page: number;
  size: number;
  params: PaginationParams;
  setPage: (page: number) => void;
  setSize: (size: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  resetPagination: () => void;
}

export function usePagination(
  initialPage: number = DEFAULT_PAGE,
  initialSize: number = DEFAULT_SIZE
): UsePaginationReturn {
  const [page, setPageState] = useState<number>(Math.max(MIN_PAGE, initialPage));
  const [size, setSizeState] = useState<number>(
    Math.min(MAX_SIZE, Math.max(MIN_SIZE, initialSize))
  );

  const setPage = (newPage: number) => {
    setPageState(Math.max(MIN_PAGE, newPage));
  };

  const setSize = (newSize: number) => {
    setSizeState(Math.min(MAX_SIZE, Math.max(MIN_SIZE, newSize)));
  };

  const nextPage = () => setPage(page + 1);
  const prevPage = () => setPage(Math.max(MIN_PAGE, page - 1));

  const resetPagination = () => {
    setPageState(DEFAULT_PAGE);
    setSizeState(DEFAULT_SIZE);
  };

  return {
    page,
    size,
    params: { page, size },
    setPage,
    setSize,
    nextPage,
    prevPage,
    resetPagination,
  };
}
