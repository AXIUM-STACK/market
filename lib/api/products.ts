/**
 * lib/api/products.ts
 *
 * Client API dédié aux produits.
 */

import { produitService } from "@/services/produit.service";
import { merchantService } from "@/services/merchant.service";
import type {
  Product,
  ProductCreateRequest,
  ProductUpdateRequest,
  PublicProductFilters,
} from "@/types/api.types";

export const productsApi = {
  list: (filters?: PublicProductFilters) => produitService.list(filters),
  getByIdOrSlug: (idOrSlug: string) => produitService.view(idOrSlug),
  getBySlug: (shopSlug: string, productSlug: string) =>
    produitService.getBySlug(shopSlug, productSlug),
  getCategories: () => produitService.getCategories(),
  incrementView: (id: string) => produitService.incrementView(id),

  // Merchant actions
  listMerchantProducts: (params?: { shop_id?: string; status_filter?: any }) =>
    merchantService.listProducts(params),
  create: (data: ProductCreateRequest) => merchantService.createProduct(data),
  update: (productId: string, data: ProductUpdateRequest) =>
    merchantService.updateProduct(productId, data),
  archive: (productId: string) => merchantService.archiveProduct(productId),
};
