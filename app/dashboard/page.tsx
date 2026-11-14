"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Store,
  Package,
  PlusCircle,
  LogOut,
  Settings,
  ShieldCheck,
  Phone,
  Eye,
  Camera,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ExternalLink,
  PauseCircle,
  PlayCircle,
  Tag,
  Clock,
  X,
  Images,
} from "lucide-react";
import { userService } from "@/services/user.service";
import { merchantService } from "@/services/merchant.service";
import { useAuth } from "@/hooks/useAuth";
import {
  type MerchantStats,
  type Product,
  type ProductStatus,
  type Shop,
  type UserProfileResponse,
} from "@/types/api.types";
import { formatPrice, getShopStatusInfo, getProductStatusInfo, formatDate } from "@/utils/format";
import { AvatarUploader } from "@/components/profile/AvatarUploader";
import { ShopLogoUploader } from "@/components/shops/ShopLogoUploader";
import { ShopCoverUploader } from "@/components/shops/ShopCoverUploader";
import { ProductImageUploader, type ProductImageUploaderRef } from "@/components/products/ProductImageUploader";
import { Button, Input, LoadingSpinner } from "@/components/ui";

const COUNTRY_CODES = [
  { code: "+243", label: "+243 (RDC)" },
  { code: "+242", label: "+242 (Congo)" },
  { code: "+250", label: "+250 (Rwanda)" },
  { code: "+257", label: "+257 (Burundi)" },
  { code: "+256", label: "+256 (Ouganda)" },
  { code: "+255", label: "+255 (Tanzanie)" },
  { code: "+254", label: "+254 (Kenya)" },
  { code: "+236", label: "+236 (RCA)" },
  { code: "+260", label: "+260 (Zambie)" },
  { code: "+244", label: "+244 (Angola)" },
];

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, logout, refreshUser } = useAuth();

  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [stats, setStats] = useState<MerchantStats | null>(null);
  const [shops, setShops] = useState<Shop[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Onglet actif : 'overview' | 'shops' | 'products' | 'profile'
  const [activeTab, setActiveTab] = useState<"overview" | "shops" | "products" | "profile">("overview");

  // Modals de gestion des photos / visuels
  const [shopForImages, setShopForImages] = useState<Shop | null>(null);
  const [productForImages, setProductForImages] = useState<Product | null>(null);
  const productUploaderRef = useRef<ProductImageUploaderRef>(null);
  const [isUploadingProductImages, setIsUploadingProductImages] = useState(false);
  const [pendingProductImagesCount, setPendingProductImagesCount] = useState(0);

  const handleCloseProductForImages = () => {
    if (isUploadingProductImages) return;
    setProductForImages(null);
    setPendingProductImagesCount(0);
  };

  const handleFinishProductImages = async () => {
    if (productUploaderRef.current && pendingProductImagesCount > 0) {
      setIsUploadingProductImages(true);
      try {
        const success = await productUploaderRef.current.uploadPendingFiles();
        if (success) {
          setProductForImages(null);
          setPendingProductImagesCount(0);
        }
      } finally {
        setIsUploadingProductImages(false);
      }
    } else {
      setProductForImages(null);
      setPendingProductImagesCount(0);
    }
  };

  const updateLocalShopVisuals = (shopId: string, visuals: { logo_url?: string; cover_image_url?: string }) => {
    setShops((prev) =>
      prev.map((s) => (s.id === shopId ? { ...s, ...visuals } : s))
    );
    setShopForImages((prev) => (prev && prev.id === shopId ? { ...prev, ...visuals } : prev));
  };

  const updateLocalProductImages = (productId: string, updatedImages: any[]) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, images: updatedImages } : p))
    );
    setProductForImages((prev) => (prev && prev.id === productId ? { ...prev, images: updatedImages } : prev));
  };

  // État formulaire profil marchand
  const [whatsappCountryCode, setWhatsappCountryCode] = useState("+243");
  const [whatsappRawNumber, setWhatsappRawNumber] = useState("");
  const [bio, setBio] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [merchantSubmitting, setMerchantSubmitting] = useState(false);
  const [merchantSuccess, setMerchantSuccess] = useState<string | null>(null);
  const [merchantError, setMerchantError] = useState<string | null>(null);

  // Actions Boutiques & Produits
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await userService.getMe();
      setProfile(user);
      setDisplayName(user.display_name || "");

      if (user?.merchant_profile) {
        let phone = (user.merchant_profile.whatsapp_number || "").replace(/[\s\-()]/g, "");
        let foundCode = "+243";
        for (const item of COUNTRY_CODES) {
          const rawPrefix = item.code.replace("+", "");
          if (phone.startsWith(item.code)) {
            foundCode = item.code;
            phone = phone.slice(item.code.length);
            break;
          } else if (phone.startsWith(rawPrefix)) {
            foundCode = item.code;
            phone = phone.slice(rawPrefix.length);
            break;
          }
        }
        // Retirer tout surplus d'indicatif dupliqué (ex: 243243900... -> 900...)
        const rawCodeDigits = foundCode.replace("+", "");
        while (phone.startsWith(rawCodeDigits)) {
          phone = phone.slice(rawCodeDigits.length);
        }
        phone = phone.replace(/^0+/, "");
        setWhatsappCountryCode(foundCode);
        setWhatsappRawNumber(phone);
        setBio(user.merchant_profile.bio || "");

        // Chargement parallèle des statistiques, boutiques et produits du marchand
        const [statsData, shopsData, productsData] = await Promise.allSettled([
          merchantService.getStats(),
          merchantService.listShops(),
          merchantService.listProducts(),
        ]);

        if (statsData.status === "fulfilled") setStats(statsData.value);
        if (shopsData.status === "fulfilled") setShops(shopsData.value);
        if (productsData.status === "fulfilled") setProducts(productsData.value);
      }
    } catch {
      setError("Session expirée ou problème de connexion. Veuillez vous reconnecter.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push("/auth/login");
      return;
    }
    loadData();
  }, [isAuthenticated, authLoading]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  // Enregistrement / Mise à jour du profil marchand
  const handleMerchantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMerchantSubmitting(true);
    setMerchantError(null);
    setMerchantSuccess(null);

    // Nettoyer le numéro : supprimer les caractères non numériques
    let cleanedDigits = whatsappRawNumber.replace(/\D/g, "");
    // Retirer tout surplus d'indicatif si l'utilisateur l'a retapé dans le champ (ex: 243...)
    const codeDigits = whatsappCountryCode.replace("+", "");
    while (cleanedDigits.startsWith(codeDigits)) {
      cleanedDigits = cleanedDigits.slice(codeDigits.length);
    }
    // Retirer le zéro initial si présent (ex: 0900163658 -> 900163658)
    cleanedDigits = cleanedDigits.replace(/^0+/, "");

    if (!cleanedDigits) {
      setMerchantError("Veuillez renseigner un numéro WhatsApp valide.");
      setMerchantSubmitting(false);
      return;
    }
    const formattedWhatsApp = `${whatsappCountryCode}${cleanedDigits}`;

    try {
      await merchantService.upsertProfile({
        whatsapp_number: formattedWhatsApp,
        bio: bio.trim(),
      });

      if (displayName.trim() && displayName !== profile?.display_name) {
        await userService.updateMe({ display_name: displayName.trim() });
      }

      setMerchantSuccess("Profil marchand mis à jour avec succès !");
      await refreshUser();
      await loadData();
    } catch (err: any) {
      setMerchantError(err?.message || "Une erreur est survenue lors de la mise à jour.");
    } finally {
      setMerchantSubmitting(false);
    }
  };


  // Basculer le statut d'une boutique (ACTIVE <-> PAUSED)
  const handleToggleShopStatus = async (shop: Shop) => {
    if (shop.status !== "ACTIVE" && shop.status !== "PAUSED") return;

    const nextStatus = shop.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    setActionLoadingId(`shop-${shop.id}`);
    try {
      await merchantService.updateShop(shop.id, { status: nextStatus });
      setShops((prev) =>
        prev.map((s) => (s.id === shop.id ? { ...s, status: nextStatus } : s))
      );
    } catch (err: any) {
      alert("Impossible de modifier le statut : " + (err?.message || "Erreur"));
    } finally {
      setActionLoadingId(null);
    }
  };

  // Archiver une boutique
  const handleArchiveShop = async (shopId: string, shopName: string) => {
    if (!confirm(`Confirmer l'archivage de la boutique "${shopName}" ?`)) return;

    setActionLoadingId(`archive-shop-${shopId}`);
    try {
      await merchantService.archiveShop(shopId);
      setShops((prev) => prev.filter((s) => s.id !== shopId));
    } catch (err: any) {
      alert("Erreur lors de l'archivage : " + (err?.message || "Erreur"));
    } finally {
      setActionLoadingId(null);
    }
  };

  // Archiver un produit
  const handleArchiveProduct = async (productId: string, productName: string) => {
    if (!confirm(`Confirmer l'archivage du produit "${productName}" ?`)) return;

    setActionLoadingId(`archive-prod-${productId}`);
    try {
      await merchantService.archiveProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (err: any) {
      alert("Erreur lors de l'archivage : " + (err?.message || "Erreur"));
    } finally {
      setActionLoadingId(null);
    }
  };

  // Modifier le statut d'un produit (ACTIVE, DRAFT, OUT_OF_STOCK, ARCHIVED)
  const handleUpdateProductStatus = async (productId: string, newStatus: ProductStatus) => {
    setActionLoadingId(`status-${productId}`);
    try {
      await merchantService.updateProduct(productId, { status: newStatus });
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, status: newStatus } : p))
      );
    } catch (err: any) {
      alert("Erreur lors du changement de statut : " + (err?.message || "Erreur"));
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner size="lg" label="Chargement de votre espace marchand..." />
      </div>
    );
  }

  const isMerchant = Boolean(profile?.merchant_profile);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* ── EN-TÊTE DASHBOARD ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-200 pb-6">
        <div className="flex items-center gap-4">
          <AvatarUploader
            currentAvatarUrl={profile?.avatar_url}
            onAvatarUpdated={async () => {
              await refreshUser();
              await loadData();
            }}
            size="md"
          />

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
                {profile?.display_name || profile?.username}
              </h1>
              {isMerchant && (
                <span className="badge badge-success badge-sm gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Marchand
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-base-content/60">
              @{profile?.username} · Membre depuis {formatDate(profile?.created_at)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isMerchant && (
            <>
              <Link
                href="/dashboard/boutique/creer"
                className="btn btn-outline btn-sm rounded-xl gap-1 text-xs font-semibold"
              >
                <Store className="w-4 h-4" />
                <span className="hidden sm:inline">Nouvelle boutique</span>
              </Link>
              <Link
                href="/dashboard/produit/creer"
                className="btn btn-primary btn-sm rounded-xl gap-1 text-xs font-bold"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Ajouter un article</span>
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-ghost btn-circle btn-sm text-error"
            title="Se déconnecter"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── SI PAS ENCORE MARCHAND : ONBOARDING ────────────────────────── */}
      {!isMerchant && (
        <div className="card bg-gradient-to-br from-emerald-600/10 via-base-100 to-base-200 border-2 border-emerald-600/20 p-4 sm:p-8 rounded-2xl sm:rounded-3xl shadow-sm space-y-5 sm:space-y-6">
          <div className="max-w-xl space-y-2">
            <span className="badge badge-accent badge-sm font-bold">Étape suivante</span>
            <h2 className="text-xl sm:text-2xl font-black text-base-content">
              Activez votre profil marchand
            </h2>
            <p className="text-sm text-base-content/75 leading-relaxed">
              Pour créer vos boutiques et publier des articles commandables sur WhatsApp, renseignez votre numéro WhatsApp commercial.
            </p>
          </div>

          <form onSubmit={handleMerchantSubmit} className="max-w-md w-full space-y-4">
            {merchantError && (
              <div className="alert alert-error text-xs rounded-xl py-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{merchantError}</span>
              </div>
            )}

            <div className="form-control w-full">
              <label className="label py-1.5" htmlFor="merchant-whatsapp">
                <span className="label-text font-medium text-sm text-base-content/80">
                  Numéro WhatsApp commercial
                </span>
              </label>
              <div className="flex gap-2 w-full">
                <select
                  value={whatsappCountryCode}
                  onChange={(e) => setWhatsappCountryCode(e.target.value)}
                  disabled={merchantSubmitting}
                  className="select select-bordered w-2/5 sm:w-36 text-sm font-semibold focus:select-primary px-2.5"
                  aria-label="Indicatif pays"
                >
                  {COUNTRY_CODES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.label}
                    </option>
                  ))}
                </select>

                <input
                  id="merchant-whatsapp"
                  type="tel"
                  inputMode="numeric"
                  placeholder="Ex: 900163658 ou 0900163658"
                  value={whatsappRawNumber}
                  onChange={(e) => setWhatsappRawNumber(e.target.value)}
                  disabled={merchantSubmitting}
                  className="input input-bordered w-4/5 flex-1 text-base focus:input-primary min-w-0"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-base-content/80">
                Biographie / Présentation commerciale (optionnelle)
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Décrivez brièvement vos activités commerciales..."
                className="textarea textarea-bordered w-full rounded-xl text-sm"
                rows={3}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={merchantSubmitting}
              className="rounded-xl font-bold w-full sm:w-auto"
            >
              Activer mon profil marchand
            </Button>
          </form>
        </div>
      )}

      {/* ── ESPACE MARCHAND ACTIF ────────────────────────────────────── */}
      {isMerchant && (
        <div className="space-y-6">
          {/* Navigation par Onglets */}
          <div className="flex items-center gap-2 border-b border-base-200 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`btn btn-sm rounded-xl text-xs font-semibold ${activeTab === "overview" ? "btn-primary" : "btn-ghost"
                }`}
            >
              Vue générale
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("shops")}
              className={`btn btn-sm rounded-xl text-xs font-semibold ${activeTab === "shops" ? "btn-primary" : "btn-ghost"
                }`}
            >
              Boutiques ({shops.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`btn btn-sm rounded-xl text-xs font-semibold ${activeTab === "products" ? "btn-primary" : "btn-ghost"
                }`}
            >
              Articles ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`btn btn-sm rounded-xl text-xs font-semibold ${activeTab === "profile" ? "btn-primary" : "btn-ghost"
                }`}
            >
              Paramètres profil
            </button>
          </div>

          {/* ── VUE GÉNÉRALE (STATISTIQUES) ───────────────────────────── */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* Grille des Stats Clés */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-base-100 border border-base-200 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between text-base-content/60">
                    <span className="text-xs font-semibold">Boutiques</span>
                    <Store className="w-4 h-4 text-primary" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-base-content tabular-nums">
                    {stats?.shops_count ?? shops.length}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-base-100 border border-base-200 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between text-base-content/60">
                    <span className="text-xs font-semibold">Articles en vente</span>
                    <Package className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-600 tabular-nums">
                    {stats?.active_products_count ?? products.filter((p) => p.status === "ACTIVE").length}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-base-100 border border-base-200 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between text-base-content/60">
                    <span className="text-xs font-semibold">Brouillons</span>
                    <Clock className="w-4 h-4 text-warning" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-warning tabular-nums">
                    {stats?.draft_products_count ?? products.filter((p) => p.status === "DRAFT").length}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-base-100 border border-base-200 shadow-2xs space-y-1">
                  <div className="flex items-center justify-between text-base-content/60">
                    <span className="text-xs font-semibold">Consultations totales</span>
                    <Eye className="w-4 h-4 text-secondary" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-secondary tabular-nums">
                    {stats?.total_views ?? products.reduce((acc, p) => acc + (p.view_count || 0), 0)}
                  </div>
                </div>
              </div>

              {/* Raccourcis Rapides */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 sm:p-6 rounded-3xl bg-base-100 border border-base-200 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <Store className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base">Vos Boutiques</h3>
                      <p className="text-xs text-base-content/60">Gérez vos vitrines commerciales</p>
                    </div>
                  </div>
                  <p className="text-xs text-base-content/75">
                    {shops.length} boutique{shops.length > 1 ? "s" : ""} enregistrée{shops.length > 1 ? "s" : ""}.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("shops")}
                      className="btn btn-outline btn-sm rounded-xl text-xs font-semibold"
                    >
                      Consulter les boutiques
                    </button>
                    <Link
                      href="/dashboard/boutique/creer"
                      className="btn btn-primary btn-sm rounded-xl text-xs font-bold"
                    >
                      + Créer une boutique
                    </Link>
                  </div>
                </div>

                <div className="p-5 sm:p-6 rounded-3xl bg-base-100 border border-base-200 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base">Vos Articles</h3>
                      <p className="text-xs text-base-content/60">Publiez et organisez vos produits</p>
                    </div>
                  </div>
                  <p className="text-xs text-base-content/75">
                    {products.length} produit{products.length > 1 ? "s" : ""} enregistré{products.length > 1 ? "s" : ""}.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("products")}
                      className="btn btn-outline btn-sm rounded-xl text-xs font-semibold"
                    >
                      Consulter les articles
                    </button>
                    <Link
                      href="/dashboard/produit/creer"
                      className="btn btn-primary btn-sm rounded-xl text-xs font-bold"
                    >
                      + Ajouter un article
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── LISTE DES BOUTIQUES ───────────────────────────────────── */}
          {activeTab === "shops" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Toutes vos boutiques</h2>
                <Link
                  href="/dashboard/boutique/creer"
                  className="btn btn-primary btn-sm rounded-xl gap-1 text-xs font-bold"
                >
                  <PlusCircle className="w-4 h-4" />
                  Créer une boutique
                </Link>
              </div>

              {shops.length === 0 ? (
                <div className="p-10 text-center rounded-3xl bg-base-100 border border-base-200 space-y-3">
                  <Store className="w-12 h-12 text-base-content/30 mx-auto" />
                  <h3 className="font-bold text-base">Aucune boutique pour le moment</h3>
                  <p className="text-xs text-base-content/60 max-w-sm mx-auto">
                    Créez votre première boutique pour commencer à publier vos articles.
                  </p>
                  <Link
                    href="/dashboard/boutique/creer"
                    className="btn btn-primary btn-sm rounded-xl font-bold"
                  >
                    Créer ma première boutique
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-base-200 bg-base-100">
                  <table className="table table-sm">
                    <thead>
                      <tr className="bg-base-200/50 text-xs">
                        <th>Boutique</th>
                        <th>Statut</th>
                        <th>Date de création</th>
                        <th className="text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shops.map((shop) => {
                        const statusInfo = getShopStatusInfo(shop.status);
                        const isActionLoading = actionLoadingId === `shop-${shop.id}`;

                        return (
                          <tr key={shop.id} className="hover:bg-base-200/30">
                            <td>
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => setShopForImages(shop)}
                                  className="relative group w-11 h-11 rounded-xl bg-base-200 overflow-hidden flex-shrink-0 border border-base-300 hover:border-primary transition-all text-left"
                                  title="Cliquer pour gérer le logo et la couverture"
                                >
                                  {shop.logo_url ? (
                                    <img
                                      src={shop.logo_url}
                                      alt={shop.name}
                                      className="w-full h-full object-cover group-hover:opacity-75 transition-opacity"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                      <Store className="w-5 h-5" />
                                    </div>
                                  )}
                                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                                    <Camera className="w-4 h-4" />
                                  </div>
                                </button>
                                <div>
                                  <div className="font-bold text-sm">{shop.name}</div>
                                  <div className="text-xs text-base-content/50 truncate max-w-xs">
                                    {shop.description || "Aucune description"}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className={`badge badge-sm text-xs font-semibold whitespace-nowrap ${statusInfo.badgeClass}`}>
                                {statusInfo.label}
                              </span>
                              {shop.status === "REJECTED" && (
                                <div className="mt-1 max-w-xs">
                                  {shop.rejection_reason && (
                                    <p className="text-[11px] text-error font-medium">
                                      Motif : {shop.rejection_reason}
                                    </p>
                                  )}
                                  <span className="text-[10px] text-base-content/50 block">
                                    Ajout d&apos;articles désactivé
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="text-xs text-base-content/70">
                              {formatDate(shop.created_at)}
                            </td>
                            <td className="text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setShopForImages(shop)}
                                  className="btn btn-outline btn-xs rounded-lg gap-1 border-primary/40 text-primary hover:bg-primary hover:text-white"
                                  title="Gérer le logo et la couverture"
                                >
                                  <Camera className="w-3.5 h-3.5" />
                                  <span>Visuels</span>
                                </button>

                                {shop.status === "ACTIVE" ? (
                                  <button
                                    type="button"
                                    disabled={isActionLoading}
                                    onClick={() => handleToggleShopStatus(shop)}
                                    className="btn btn-ghost btn-xs text-warning gap-1"
                                    title="Mettre en pause"
                                  >
                                    <PauseCircle className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Pause</span>
                                  </button>
                                ) : shop.status === "PAUSED" ? (
                                  <button
                                    type="button"
                                    disabled={isActionLoading}
                                    onClick={() => handleToggleShopStatus(shop)}
                                    className="btn btn-ghost btn-xs text-success gap-1"
                                    title="Réactiver la boutique"
                                  >
                                    <PlayCircle className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Réactiver</span>
                                  </button>
                                ) : null}

                                <Link
                                  href={`/boutiques/${shop.slug || shop.id}`}
                                  className="btn btn-ghost btn-xs text-base-content/70"
                                  title="Voir la vitrine publique"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </Link>

                                <button
                                  type="button"
                                  onClick={() => handleArchiveShop(shop.id, shop.name)}
                                  className="btn btn-ghost btn-xs text-error"
                                  title="Archiver la boutique"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── LISTE DES ARTICLES ────────────────────────────────────── */}
          {activeTab === "products" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Tous vos articles</h2>
                <Link
                  href="/dashboard/produit/creer"
                  className="btn btn-primary btn-sm rounded-xl gap-1 text-xs font-bold"
                >
                  <PlusCircle className="w-4 h-4" />
                  Ajouter un article
                </Link>
              </div>

              {products.length === 0 ? (
                <div className="p-10 text-center rounded-3xl bg-base-100 border border-base-200 space-y-3">
                  <Package className="w-12 h-12 text-base-content/30 mx-auto" />
                  <h3 className="font-bold text-base">Aucun article enregistré</h3>
                  <p className="text-xs text-base-content/60 max-w-sm mx-auto">
                    Ajoutez vos premiers produits avec photos et prix pour commencer à recevoir des messages sur WhatsApp.
                  </p>
                  <Link
                    href="/dashboard/produit/creer"
                    className="btn btn-primary btn-sm rounded-xl font-bold"
                  >
                    Ajouter mon premier article
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-base-200 bg-base-100">
                  <table className="table table-sm">
                    <thead>
                      <tr className="bg-base-200/50 text-xs">
                        <th>Article</th>
                        <th>Prix</th>
                        <th>Stock</th>
                        <th>Statut</th>
                        <th>Vues</th>
                        <th className="text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((prod) => {
                        const statusInfo = getProductStatusInfo(prod.status);
                        const firstImage = prod.images?.[0]?.url;
                        const prodShop = shops.find((s) => s.id === prod.shop_id);
                        const resolvedShopSlug = prodShop?.slug || prod.shop_slug;
                        const productUrl = resolvedShopSlug
                          ? `/produits/${resolvedShopSlug}/${prod.slug || prod.id}`
                          : `/produits/${prod.slug || prod.id}`;

                        return (
                          <tr key={prod.id} className="hover:bg-base-200/30">
                            <td>
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => setProductForImages(prod)}
                                  className="relative group w-11 h-11 rounded-xl bg-base-200 overflow-hidden flex-shrink-0 border border-base-300 hover:border-primary transition-all text-left"
                                  title="Cliquer pour gérer les photos du produit"
                                >
                                  {firstImage ? (
                                    <img
                                      src={firstImage}
                                      alt={prod.name}
                                      className="w-full h-full object-cover group-hover:opacity-75 transition-opacity"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                      <Package className="w-5 h-5" />
                                    </div>
                                  )}
                                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                                    <Camera className="w-4 h-4" />
                                  </div>
                                </button>
                                <div>
                                  <div className="font-bold text-sm">{prod.name}</div>
                                  <div className="flex items-center gap-2 text-xs text-base-content/50">
                                    <span>{prod.shop_name || "Boutique"}</span>
                                    <span>·</span>
                                    <span className="font-medium text-[11px] text-primary">
                                      {prod.images?.length || 0}/5 photo{prod.images?.length && prod.images.length > 1 ? "s" : ""}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="font-bold text-sm tabular-nums">
                              {formatPrice(prod.price, prod.currency)}
                            </td>
                            <td className="text-xs tabular-nums">
                              {prod.stock_quantity ?? "—"}
                            </td>
                            <td>
                              <div className="relative inline-flex items-center">
                                <select
                                  value={prod.status || "ACTIVE"}
                                  disabled={actionLoadingId === `status-${prod.id}`}
                                  onChange={(e) => handleUpdateProductStatus(prod.id, e.target.value as ProductStatus)}
                                  className={`select select-xs rounded-lg text-xs font-semibold cursor-pointer border h-7 min-h-[1.75rem] pl-2 pr-6 ${prod.status === "ACTIVE"
                                      ? "bg-success/15 text-success border-success/30 font-bold"
                                      : prod.status === "OUT_OF_STOCK"
                                        ? "bg-warning/15 text-warning border-warning/30 font-bold"
                                        : prod.status === "DRAFT"
                                          ? "bg-base-200 text-base-content/80 border-base-300"
                                          : "bg-base-200 text-base-content/60 border-base-300 line-through"
                                    } focus:outline-none focus:ring-1 focus:ring-primary transition-all whitespace-nowrap`}
                                  title="Changer le statut du produit"
                                >
                                  <option value="ACTIVE" className="bg-base-100 text-base-content font-semibold">En vente</option>
                                  <option value="DRAFT" className="bg-base-100 text-base-content font-semibold">Brouillon</option>
                                  <option value="OUT_OF_STOCK" className="bg-base-100 text-base-content font-semibold">Rupture de stock</option>
                                  <option value="ARCHIVED" className="bg-base-100 text-base-content font-semibold">Archivé</option>
                                </select>
                                {actionLoadingId === `status-${prod.id}` && (
                                  <span className="loading loading-spinner loading-xs text-primary absolute right-1.5 pointer-events-none" />
                                )}
                              </div>
                            </td>
                            <td className="text-xs text-base-content/60 tabular-nums">
                              {prod.view_count || 0}
                            </td>
                            <td className="text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setProductForImages(prod)}
                                  className="btn btn-outline btn-xs rounded-lg gap-1 border-primary/40 text-primary hover:bg-primary hover:text-white"
                                  title="Gérer les photos de l'article"
                                >
                                  <Camera className="w-3.5 h-3.5" />
                                  <span>Photos ({prod.images?.length || 0}/5)</span>
                                </button>

                                <Link
                                  href={productUrl}
                                  className="btn btn-ghost btn-xs text-base-content/70"
                                  title="Consulter la fiche"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </Link>

                                <button
                                  type="button"
                                  onClick={() => handleArchiveProduct(prod.id, prod.name)}
                                  className="btn btn-ghost btn-xs text-error"
                                  title="Archiver le produit"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── PARAMÈTRES DU PROFIL MARCHAND ─────────────────────────── */}
          {activeTab === "profile" && (
            <div className="card bg-base-100 border border-base-200 p-6 sm:p-8 rounded-3xl shadow-sm max-w-xl space-y-6">
              <div>
                <h2 className="text-lg font-bold">Paramètres de votre compte marchand</h2>
                <p className="text-xs text-base-content/60">
                  Modifiez vos coordonnées WhatsApp et les détails de votre identité commerciale.
                </p>
              </div>

              {merchantSuccess && (
                <div className="alert alert-success text-xs rounded-xl py-2.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{merchantSuccess}</span>
                </div>
              )}

              {merchantError && (
                <div className="alert alert-error text-xs rounded-xl py-2.5 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{merchantError}</span>
                </div>
              )}

              <form onSubmit={handleMerchantSubmit} className="space-y-4">
                <Input
                  label="Nom complet ou raison sociale"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />

                <div className="form-control w-full">
                  <label className="label py-1.5" htmlFor="settings-whatsapp">
                    <span className="label-text font-medium text-sm text-base-content/80">
                      Numéro WhatsApp commercial
                    </span>
                  </label>
                  <div className="flex gap-2 w-full">
                    <select
                      value={whatsappCountryCode}
                      onChange={(e) => setWhatsappCountryCode(e.target.value)}
                      disabled={merchantSubmitting}
                      className="select select-bordered w-2/5 sm:w-36 text-sm font-semibold focus:select-primary px-2.5"
                      aria-label="Indicatif pays"
                    >
                      {COUNTRY_CODES.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.label}
                        </option>
                      ))}
                    </select>

                    <input
                      id="settings-whatsapp"
                      type="tel"
                      inputMode="numeric"
                      placeholder="Ex: 900163658 ou 0900163658"
                      value={whatsappRawNumber}
                      onChange={(e) => setWhatsappRawNumber(e.target.value)}
                      disabled={merchantSubmitting}
                      className="input input-bordered w-4/5 flex-1 text-base focus:input-primary min-w-0"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-base-content/80">
                    Biographie commerciale
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Présentez votre commerce..."
                    className="textarea textarea-bordered w-full rounded-xl text-sm"
                    rows={4}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  isLoading={merchantSubmitting}
                  className="rounded-xl font-bold"
                >
                  Enregistrer les modifications
                </Button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── MODAL GESTION DES VISUELS DE LA BOUTIQUE ────────────────── */}
      {shopForImages && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-xl bg-base-100 rounded-3xl border border-base-200 shadow-2xl p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-base-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-base-content">
                    Visuels de la boutique
                  </h3>
                  <p className="text-xs text-base-content/60 font-medium">
                    {shopForImages.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShopForImages(null)}
                className="btn btn-ghost btn-circle btn-sm"
                title="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5">
              <ShopLogoUploader
                shopId={shopForImages.id}
                currentLogoUrl={shopForImages.logo_url}
                onLogoUploaded={(url) => {
                  updateLocalShopVisuals(shopForImages.id, { logo_url: url });
                }}
              />

              <div className="pt-2 border-t border-base-200">
                <ShopCoverUploader
                  shopId={shopForImages.id}
                  currentCoverUrl={shopForImages.cover_image_url}
                  onCoverUploaded={(url) => {
                    updateLocalShopVisuals(shopForImages.id, { cover_image_url: url });
                  }}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-base-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShopForImages(null)}
                className="btn btn-primary btn-sm rounded-xl px-6 font-bold"
              >
                Terminer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL GESTION DES PHOTOS DE L'ARTICLE ────────────────────── */}
      {productForImages && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-base-100 rounded-3xl border border-base-200 shadow-2xl p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-base-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-base-content">
                    Photos de l&apos;article
                  </h3>
                  <p className="text-xs text-base-content/60 font-medium truncate max-w-sm">
                    {productForImages.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseProductForImages}
                disabled={isUploadingProductImages}
                className="btn btn-ghost btn-circle btn-sm"
                title="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <ProductImageUploader
                ref={productUploaderRef}
                productId={productForImages.id}
                images={productForImages.images || []}
                onImagesChange={(updatedImages) => {
                  updateLocalProductImages(productForImages.id, updatedImages);
                }}
                onPendingFilesChange={(files) => {
                  setPendingProductImagesCount(files.length);
                }}
                disabled={isUploadingProductImages}
              />
            </div>

            <div className="pt-4 border-t border-base-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCloseProductForImages}
                disabled={isUploadingProductImages}
                className="btn btn-ghost btn-sm rounded-xl px-4 font-medium"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleFinishProductImages}
                disabled={isUploadingProductImages}
                className="btn btn-primary btn-sm rounded-xl px-6 font-bold"
              >
                {isUploadingProductImages ? (
                  <>
                    <span className="loading loading-spinner loading-xs mr-2" />
                    Téléversement en cours...
                  </>
                ) : pendingProductImagesCount > 0 ? (
                  `Terminer (${pendingProductImagesCount} nouvelle${pendingProductImagesCount > 1 ? "s" : ""})`
                ) : (
                  "Terminer"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
