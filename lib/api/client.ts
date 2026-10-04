/**
 * lib/api/client.ts
 *
 * Client HTTP centralisé AXIUMarket.
 * Réutilise l'architecture éprouvée de services/api.ts.
 */

export {
  apiClient,
  tokenStorage,
  userStorage,
  ApiRequestError,
} from "@/services/api";
