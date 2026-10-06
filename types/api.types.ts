/**
 * types/api.types.ts
 *
 * Types TypeScript canoniques pour le backend AXIUMarket API (FastAPI V1).
 * Aligné strictement sur les modèles SQLAlchemy, schemas Pydantic et routes FastAPI.
 */

// ─────────────────────────────────────────────────────────────────────────────
// ENUMS & TYPES DE BASE
// ─────────────────────────────────────────────────────────────────────────────

export type UserRole = "USER" | "SUPER_ADMIN";

export type ShopStatus =
  | "PENDING_APPROVAL"
  | "ACTIVE"
  | "EXPIRING_SOON"
  | "REJECTED"
  | "PAUSED"
  | "SUSPENDED"
  | "BLOCKED"
  | "EXPIRED"
  | "ARCHIVED";

export type ProductStatus =
  | "DRAFT"
  | "ACTIVE"
  | "OUT_OF_STOCK"
  | "ARCHIVED";

export type Currency = "CDF" | "USD";

export type MediaFolder = "products" | "shops" | "avatars" | "uploads";

export type MediaProvider = "local" | "s3" | "cloudinary" | "imagekit";

// ─────────────────────────────────────────────────────────────────────────────
// ERREURS API
// ─────────────────────────────────────────────────────────────────────────────

export interface ValidationError {
  loc: Array<string | number>;
  msg: string;
  type: string;
}

export interface HTTPValidationError {
  detail: ValidationError[];
}

export interface ApiErrorResponse {
  success: boolean;
  error?: string;
  code?: string;
  field_errors?: Record<string, string[]>;
  detail?: string | ValidationError[];
}

// ─────────────────────────────────────────────────────────────────────────────
// UTILISATEUR & AUTH
// ─────────────────────────────────────────────────────────────────────────────

export interface User {
  id: string; // UUID
  username: string;
  display_name: string;
  avatar_url?: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  deleted_at?: string | null;
  merchant_profile?: MerchantProfile | null;
  favorites?: Favorite[];
}

export interface UserProfileResponse extends User {
  merchant_profile?: MerchantProfile | null;
  favorites?: Favorite[];
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user_id: string;
  role: UserRole;
}

export interface UserRegisterRequest {
  username: string; // 3-50 chars
  display_name: string; // 2-100 chars
  password: string; // 6-128 chars
}

export interface UserUpdateRequest {
  display_name?: string;
  username?: string;
  avatar_url?: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// PROFIL MARCHAND
// ─────────────────────────────────────────────────────────────────────────────

export interface MerchantProfile {
  id: string; // UUID
  user_id: string;
  whatsapp_number: string;
  whatsapp_url?: string;
  bio?: string | null;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface MerchantProfileUpsertRequest {
  whatsapp_number: string;
  bio?: string;
}

export interface PublicMerchant {
  id: string;
  user_id: string;
  display_name: string;
  username: string;
  avatar_url?: string | null;
  whatsapp_number: string;
  whatsapp_url?: string;
  bio?: string | null;
  is_verified: boolean;
  created_at: string;
  shops_count?: number;
  active_products_count?: number;
  shops?: Shop[];
}

export interface MerchantStats {
  shops_count: number;
  active_products_count: number;
  draft_products_count: number;
  total_views: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// BOUTIQUE (SHOP)
// ─────────────────────────────────────────────────────────────────────────────

export interface Shop {
  id: string; // UUID
  merchant_id: string;
  name: string;
  slug: string;
  description?: string | null;
  logo_url?: string | null;
  cover_image_url?: string | null;
  status: ShopStatus;
  approved_at?: string | null;
  expires_at?: string | null;
  activity_months?: number;
  rejection_reason?: string | null;
  moderated_at?: string | null;
  moderated_by?: string | null;
  is_featured: boolean;
  whatsapp_url?: string;
  created_at: string;
  updated_at?: string;
  deleted_at?: string | null;
  products?: Product[];
}

export interface ShopCreateRequest {
  name: string;
  slug?: string;
  description?: string;
  logo_url?: string;
  cover_image_url?: string;
}

export interface ShopUpdateRequest {
  name?: string;
  description?: string;
  logo_url?: string;
  cover_image_url?: string;
  status?: "ACTIVE" | "PAUSED";
}

// ─────────────────────────────────────────────────────────────────────────────
// CATÉGORIE
// ─────────────────────────────────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  is_active: boolean;
  parent_id?: string | null;
  created_at?: string;
  updated_at?: string;
  subcategories?: Category[];
  children?: Category[];
}

// ─────────────────────────────────────────────────────────────────────────────
// PRODUIT & IMAGES
// ─────────────────────────────────────────────────────────────────────────────

export interface ProductImage {
  id: string;
  product_id?: string;
  file_id?: string;
  imagekit_file_id?: string; // legacy support
  url: string;
  file_path?: string;
  file_name?: string;
  width?: number;
  height?: number;
  alt_text?: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: string;
  shop_id: string;
  shop_name?: string;
  shop_slug?: string;
  category_id?: string;
  category_name?: string;
  name: string;
  slug: string;
  description?: string | null;
  price: number;
  currency: Currency;
  stock_quantity: number;
  status: ProductStatus;
  is_blocked: boolean;
  blocked_reason?: string | null;
  blocked_at?: string | null;
  is_featured: boolean;
  view_count: number;
  images: ProductImage[];
  whatsapp_url?: string;
  favorites_count?: number;
  is_favorited?: boolean;
  created_at: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface ProductCreateRequest {
  shop_id: string;
  category_id?: string;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  currency: Currency;
  stock_quantity: number;
  status: "DRAFT" | "ACTIVE";
}

export interface ProductUpdateRequest {
  category_id?: string;
  name?: string;
  slug?: string;
  description?: string;
  price?: number;
  currency?: Currency;
  stock_quantity?: number;
  status?: ProductStatus;
}

export interface ProductImageAddPayload {
  url: string;
  file_id?: string;
  imagekit_file_id?: string;
  file_name?: string;
  width?: number;
  height?: number;
  alt_text?: string | null;
  sort_order?: number;
}

export type ProductImageAttachRequest = ProductImageAddPayload;

export interface ShopImageAttachRequest {
  role: "logo" | "cover";
  url: string;
  file_id?: string;
}

export interface UploadedMedia {
  fileId: string;
  url: string;
  fileName?: string;
  filePath?: string;
  width?: number;
  height?: number;
  provider: "imagekit" | "cloudinary" | "s3" | "local";
}

export type UploadStatus =
  | "idle"
  | "validating"
  | "uploading"
  | "uploaded"
  | "saving"
  | "completed"
  | "error"
  | "cancelled";


// ─────────────────────────────────────────────────────────────────────────────
// FAVORIS
// ─────────────────────────────────────────────────────────────────────────────

export interface Favorite {
  id: string;
  user_id: string;
  product_id: string;
  product?: Product;
  created_at: string;
}

export interface FavoriteToggleResponse {
  product_id: string;
  is_favorited: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// RECHERCHE GLOBALE
// ─────────────────────────────────────────────────────────────────────────────

export interface GlobalSearchResponse {
  success: boolean;
  query: string;
  shops: Shop[];
  products: Product[];
  merchants: PublicMerchant[];
}

// ─────────────────────────────────────────────────────────────────────────────
// FILTRES DE REQUÊTES PUBLIQUES
// ─────────────────────────────────────────────────────────────────────────────

export interface PublicProductFilters {
  page?: number;
  limit?: number;
  category?: string;
  shop?: string;
  q?: string;
  in_stock?: boolean;
  featured?: boolean;
  sort?: "newest" | "oldest" | "price_asc" | "price_desc" | "popular";
}

export interface PublicShopFilters {
  page?: number;
  limit?: number;
  q?: string;
  featured?: boolean;
  sort?: "newest" | "popular";
}

export interface PublicMerchantFilters {
  page?: number;
  limit?: number;
  q?: string;
  is_verified?: boolean;
  sort?: "newest" | "popular" | "name";
}

// ─────────────────────────────────────────────────────────────────────────────
// ADMINISTRATION
// ─────────────────────────────────────────────────────────────────────────────

export interface AdminApproveShopRequest {
  duration_months: number; // 1 à 12
}

export interface AdminRejectShopRequest {
  rejection_reason: string;
}

export interface AdminRenewShopRequest {
  additional_months: number; // 1 à 12
}

export interface AdminBlockProductRequest {
  blocked_reason: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// MÉDIAS
// ─────────────────────────────────────────────────────────────────────────────

export interface MediaProvidersResponse {
  default_provider: MediaProvider;
  providers: MediaProvider[];
}

export interface PresignedUploadRequest {
  provider: MediaProvider;
  filename: string;
  content_type: string;
  folder: MediaFolder;
}

export interface PresignedUploadResponse {
  upload_url: string;
  fields?: Record<string, string>;
  file_url: string;
  file_id: string;
}

export interface ImageKitAuthResponse {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
  upload_url: string;
}

export interface CloudinaryAuthResponse {
  upload_url: string;
  api_key: string;
  cloud_name: string;
  timestamp: number;
  signature: string;
  folder: string;
}

// Alias de rétrocompatibilité pour fluidifier la migration des composants existants
export type Produit = Product;
export type Boutique = Shop;
export type Marchand = PublicMerchant;
export type UserProfile = User;
export type PaginatedProduit = Product[];
export type PaginatedBoutique = Shop[];
export type PaginatedMarchand = PublicMerchant[];
export type PaginationParams = { page?: number; size?: number; limit?: number };
