/**
 * lib/api/shops.ts
 *
 * Client API dédié aux boutiques.
 */

import { boutiqueService } from "@/services/boutique.service";
import { merchantService } from "@/services/merchant.service";
import type {
  PublicShopFilters,
  Shop,
  ShopCreateRequest,
  ShopUpdateRequest,
} from "@/types/api.types";

export const shopsApi = {
  list: (filters?: PublicShopFilters) => boutiqueService.list(filters),
  getByIdOrSlug: (idOrSlug: string) => boutiqueService.view(idOrSlug),
  delete: (id: string) => boutiqueService.delete(id),

  // Merchant actions
  listMerchantShops: () => merchantService.listShops(),
  create: (data: ShopCreateRequest) => merchantService.createShop(data),
  update: (shopId: string, data: ShopUpdateRequest) =>
    merchantService.updateShop(shopId, data),
  archive: (shopId: string) => merchantService.archiveShop(shopId),
};
