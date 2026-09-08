/**
 * types/api.types.ts
 *
 * Types TypeScript dérivés UNIQUEMENT des schemas OpenAPI confirmés.
 * Source : https://axium-market-api.onrender.com/openapi.json
 *
 * RÈGLE : Aucun champ deviné. Aucun type inventé.
 * Les schemas de réponse étant {} dans l'OpenAPI, les types de réponse
 * sont déclarés avec les champs discover-at-runtime (préfixés d'un commentaire).
 */

// ─────────────────────────────────────────────────────────────────────────────
// ERREURS API
// Source : HTTPValidationError + ValidationError schemas
// ─────────────────────────────────────────────────────────────────────────────

export interface ValidationError {
  /** Localisation du champ en erreur, ex: ["body", "username"] */
  loc: Array<string | number>;
  /** Message d'erreur humain */
  msg: string;
  /** Type d'erreur machine */
  type: string;
}

export interface HTTPValidationError {
  detail: ValidationError[];
}

/** Erreur générique retournée par l'API (format non garanti pour les non-422) */
export interface ApiError {
  detail: string | ValidationError[];
}

// ─────────────────────────────────────────────────────────────────────────────
// AUTHENTIFICATION
// Source : OAuth2PasswordBearer flow + Body_log_in_user_login_post
// ─────────────────────────────────────────────────────────────────────────────

/** Body de la requête POST /user/login (application/x-www-form-urlencoded) */
export interface LoginRequest {
  username: string;
  password: string;
  grant_type?: string | null;
  scope?: string;
  client_id?: string | null;
  client_secret?: string | null;
}

/**
 * Réponse de POST /user/login
 * ⚠️ Schema de réponse = {} dans l'OpenAPI.
 * Structure supposée OAuth2 standard, NON CONFIRMÉE dans l'OpenAPI.
 */
export interface LoginResponse {
  access_token: string;
  token_type: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// USER
// Source : QueryUserCreation, QueryUserUpdate
// ─────────────────────────────────────────────────────────────────────────────

/** Body de POST /user/register */
export interface UserCreationRequest {
  username: string;
  /** writeOnly — jamais retourné dans les réponses */
  password: string;
}

/** Body de PATCH /user/modify */
export interface UserUpdateRequest {
  username?: string | null;
  /** writeOnly — jamais retourné dans les réponses */
  password?: string | null;
}

/** Body de PUT /user/upload/photo (multipart/form-data) */
export interface UserPhotoUploadRequest {
  /** 1 seul fichier image */
  image: File;
}

/**
 * Réponse de POST /user/me — Profil utilisateur
 * ⚠️ Schema de réponse = {} dans l'OpenAPI.
 * Champs probables mais NON CONFIRMÉS.
 */
export interface UserProfile {
  // Champs NON CONFIRMÉS dans l'OpenAPI — à découvrir en testant l'API
  [key: string]: unknown;
}

// ─────────────────────────────────────────────────────────────────────────────
// MARCHAND
// Source : QueryMerchantCreation, QueryMerchantUpdate
// ─────────────────────────────────────────────────────────────────────────────

/** Body de POST /marchand/register */
export interface MarchandCreationRequest {
  /** Contact marchand (WhatsApp / téléphone — format libre, string non contraint) */
  contact: string;
  /** Biographie du marchand */
  bio?: string; // default: "Pas encore de bio"
}

/** Body de PATCH /marchand/modify */
export interface MarchandUpdateRequest {
  contact?: string | null;
  bio?: string | null;
}

/**
 * Réponse de GET /marchand/list ou GET /marchand/view/{id}
 * ⚠️ Schema de réponse = {} dans l'OpenAPI.
 * Seuls contact et bio sont confirmés comme champs du marchand.
 */
export interface Marchand {
  // Champs NON CONFIRMÉS dans l'OpenAPI — à découvrir en testant l'API
  contact: string;
  bio: string;
  [key: string]: unknown;
}

/** Réponse paginée de GET /marchand/list */
export interface PaginatedMarchand {
  // Structure de pagination NON CONFIRMÉE dans l'OpenAPI
  [key: string]: unknown;
}

// ─────────────────────────────────────────────────────────────────────────────
// BOUTIQUE
// Source : QueryShopCreation, QueryShopUpdate
// ─────────────────────────────────────────────────────────────────────────────

/** Body de POST /boutique/create */
export interface BoutiqueCreationRequest {
  /** Coordonnée géographique (axe X — longitude ou latitude, ordre non précisé) */
  X: number;
  /** Coordonnée géographique (axe Y — latitude ou longitude, ordre non précisé) */
  Y: number;
  /** Adresse textuelle */
  adresse: string;
  /** Nom de la boutique */
  name: string;
  /** Description de la boutique */
  description?: string; // default: "Pas de description"
}

/**
 * Body de PATCH /boutique/{id}
 * ⚠️ adresse est ABSENT de QueryShopUpdate — l'adresse textuelle ne peut pas être modifiée.
 */
export interface BoutiqueUpdateRequest {
  X?: number | null;
  Y?: number | null;
  description?: string | null;
  name?: string | null;
}

/** Query params de PUT /boutique/upload/photo */
export interface BoutiquePhotoUploadParams {
  /** ID de la boutique (string ou UUID) */
  id: string;
  /** Indices des photos à remplacer (optionnel) */
  indexs?: number[] | null;
}

/** Body de PUT /boutique/upload/photo (multipart/form-data) */
export interface BoutiquePhotoUploadRequest {
  /** Plusieurs fichiers possibles */
  images: File[];
}

/**
 * Réponse de GET /boutique/list ou GET /boutique/view/{id}
 * ⚠️ Schema de réponse = {} dans l'OpenAPI.
 * Seuls les champs de création sont confirmés.
 */
export interface Boutique {
  X: number;
  Y: number;
  adresse: string;
  name: string;
  description: string;
  // Champs NON CONFIRMÉS dans l'OpenAPI — à découvrir en testant l'API
  [key: string]: unknown;
}

/** Réponse paginée de GET /boutique/list */
export interface PaginatedBoutique {
  // Structure de pagination NON CONFIRMÉE dans l'OpenAPI
  [key: string]: unknown;
}

// ─────────────────────────────────────────────────────────────────────────────
// PRODUIT
// Source : QueryProductCreation, QueryProductUpdate
// ─────────────────────────────────────────────────────────────────────────────

/** Body de POST /produit/create */
export interface ProduitCreationRequest {
  /** ID de la boutique parente (string ou UUID) */
  shop_id: string;
  /** Catégorie du produit (string libre — aucune enum définie dans l'OpenAPI) */
  categorie: string;
  /** Nom de l'article */
  article: string;
  /** Prix (entier — devise NON DÉFINIE dans l'OpenAPI) */
  prix: number;
  /** Description du produit */
  description: string;
}

/**
 * Body de PATCH /produit/{id}
 * ⚠️ shop_id est ABSENT de QueryProductUpdate — un produit ne peut pas être
 * déplacé vers une autre boutique via cet endpoint.
 */
export interface ProduitUpdateRequest {
  categorie?: string | null;
  article?: string | null;
  prix?: number | null;
  description?: string | null;
}

/** Query params de PUT /produit/upload/photo */
export interface ProduitPhotoUploadParams {
  /** ID du produit (string ou UUID) */
  id: string;
  /** Indices des photos à remplacer (optionnel) */
  indexs?: number[] | null;
}

/** Body de PUT /produit/upload/photo (multipart/form-data) */
export interface ProduitPhotoUploadRequest {
  /** Plusieurs fichiers possibles */
  images: File[];
}

/**
 * Réponse de GET /produit/list ou GET /produit/view/{id}
 * ⚠️ Schema de réponse = {} dans l'OpenAPI.
 * Seuls les champs de création sont confirmés.
 */
export interface Produit {
  shop_id: string;
  categorie: string;
  article: string;
  prix: number;
  description: string;
  // Champs NON CONFIRMÉS dans l'OpenAPI — à découvrir en testant l'API
  [key: string]: unknown;
}

/** Réponse paginée de GET /produit/list */
export interface PaginatedProduit {
  // Structure de pagination NON CONFIRMÉE dans l'OpenAPI
  [key: string]: unknown;
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGINATION
// Source : query params page/size communs aux endpoints list
// ─────────────────────────────────────────────────────────────────────────────

/** Paramètres de pagination communs aux endpoints list */
export interface PaginationParams {
  /** Numéro de page (min: 1, default: 1) */
  page?: number;
  /** Taille de page (min: 1, max: 20, default: 5) */
  size?: number;
}
