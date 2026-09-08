/**
 * hooks/useApiRequest.ts
 *
 * Hook générique pour les requêtes API asynchrones.
 * Gère les états loading, error, data.
 */

"use client";

import { useCallback, useState } from "react";
import { ApiRequestError } from "@/services/api";
import type { HTTPValidationError } from "@/types/api.types";

interface ApiRequestState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  validationErrors: HTTPValidationError | null;
}

interface UseApiRequestReturn<T, Args extends unknown[]> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  validationErrors: HTTPValidationError | null;
  execute: (...args: Args) => Promise<T | null>;
  reset: () => void;
}

/**
 * Hook générique pour les requêtes API.
 *
 * @example
 * const { data, isLoading, error, execute } = useApiRequest(produitService.list);
 * // Dans un useEffect ou un handler :
 * await execute({ page: 1, size: 5 });
 */
export function useApiRequest<T, Args extends unknown[]>(
  requestFn: (...args: Args) => Promise<T>
): UseApiRequestReturn<T, Args> {
  const [state, setState] = useState<ApiRequestState<T>>({
    data: null,
    isLoading: false,
    error: null,
    validationErrors: null,
  });

  const execute = useCallback(
    async (...args: Args): Promise<T | null> => {
      setState({ data: null, isLoading: true, error: null, validationErrors: null });
      try {
        const result = await requestFn(...args);
        setState({ data: result, isLoading: false, error: null, validationErrors: null });
        return result;
      } catch (err) {
        if (err instanceof ApiRequestError) {
          if (err.isValidationError()) {
            setState({
              data: null,
              isLoading: false,
              error: "Données invalides",
              validationErrors: err.body as HTTPValidationError,
            });
          } else {
            setState({
              data: null,
              isLoading: false,
              error: `Erreur ${err.status}`,
              validationErrors: null,
            });
          }
        } else {
          setState({
            data: null,
            isLoading: false,
            error: "Une erreur inattendue est survenue",
            validationErrors: null,
          });
        }
        return null;
      }
    },
    [requestFn]
  );

  const reset = useCallback(() => {
    setState({ data: null, isLoading: false, error: null, validationErrors: null });
  }, []);

  return {
    ...state,
    execute,
    reset,
  };
}
