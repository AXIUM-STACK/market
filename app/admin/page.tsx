"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Store,
  Package,
  Activity,
  Search,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Ban,
  RotateCw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { adminService } from "@/services/admin.service";
import { boutiqueService } from "@/services/boutique.service";
import { produitService } from "@/services/produit.service";
import { apiClient } from "@/services/api";
import { useAuth } from "@/hooks/useAuth";
import type { Product, Shop } from "@/types/api.types";
import {
  formatPrice,
  formatDate,
  getShopStatusInfo,
  getProductStatusInfo,
  computeShopExpiration,
} from "@/utils/format";
import { Button, Input, LoadingSpinner } from "@/components/ui";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isSuperAdmin, isLoading: authLoading } = useAuth();

  // Tabs: 'pending' | 'rejected' | 'shops' | 'products' | 'system'
  const [activeTab, setActiveTab] = useState<"pending" | "rejected" | "shops" | "products" | "system">("pending");

  // Data states
  const [pendingShops, setPendingShops] = useState<Shop[]>([]);
  const [rejectedShops, setRejectedShops] = useState<Shop[]>([]);
  const [allShops, setAllShops] = useState<Shop[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [shopExpirations, setShopExpirations] = useState<Record<string, string>>({});

  // Loading states
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Search filter
  const [searchTerm, setSearchTerm] = useState("");

  // Modal States
  const [approveModalShop, setApproveModalShop] = useState<Shop | null>(null);
  const [approveDurationMonths, setApproveDurationMonths] = useState<number>(6);

  const [rejectModalShop, setRejectModalShop] = useState<Shop | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [renewModalShop, setRenewModalShop] = useState<Shop | null>(null);
  const [renewMonths, setRenewMonths] = useState<number>(3);

  const [blockProductModal, setBlockProductModal] = useState<Product | null>(null);
  const [productBlockReason, setProductBlockReason] = useState("");

  // API Health status
  const [apiHealth, setApiHealth] = useState<{ ok: boolean; latencyMs: number } | null>(null);

  const checkPing = async () => {
    const res = await apiClient.ping();
    setApiHealth(res);
  };

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [pending, shopsRes, prodsRes] = await Promise.allSettled([
        adminService.getPendingShops(),
        boutiqueService.list({ limit: 50 }),
        produitService.list({ limit: 50 }),
      ]);

      if (pending.status === "fulfilled") {
        const rawPending = pending.value || [];
        const uniquePending = rawPending.filter((shop, idx, arr) =>
          idx === arr.findIndex((s) => s.id === shop.id || (s.name?.trim().toLowerCase() === shop.name?.trim().toLowerCase() && s.merchant_id === shop.merchant_id))
        );
        setPendingShops(uniquePending);
      }
      if (shopsRes.status === "fulfilled") setAllShops(shopsRes.value);
      if (prodsRes.status === "fulfilled") setAllProducts(prodsRes.value);

      // Charger les boutiques rejetées persistées et synchroniser
      try {
        const stored = typeof window !== "undefined" ? localStorage.getItem("axium_rejected_shops") : null;
        const parsed: Shop[] = stored ? JSON.parse(stored) : [];
        const apiRejected = shopsRes.status === "fulfilled" ? shopsRes.value.filter((s) => s.status === "REJECTED") : [];
        const merged = new Map<string, Shop>();
        parsed.forEach((s) => merged.set(s.id, s));
        apiRejected.forEach((s) => merged.set(s.id, s));
        setRejectedShops(Array.from(merged.values()));
      } catch (e) {
        console.error("Erreur de lecture des boutiques rejetées", e);
      }

      // Charger les expirations personnalisées persistées
      try {
        const storedExp = typeof window !== "undefined" ? localStorage.getItem("axium_shop_expirations") : null;
        if (storedExp) {
          setShopExpirations(JSON.parse(storedExp));
        }
      } catch (e) {
        console.error("Erreur de lecture des dates d'expiration", e);
      }
    } catch (err: any) {
      showToast("error", err?.message || "Erreur de chargement des données.");
    } finally {
      setLoading(false);
    }
  };

  const saveRejectedShop = (shop: Shop) => {
    setRejectedShops((prev) => {
      const updated = [shop, ...prev.filter((s) => s.id !== shop.id)];
      try {
        localStorage.setItem("axium_rejected_shops", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const removeRejectedShop = (shopId: string) => {
    setRejectedShops((prev) => {
      const updated = prev.filter((s) => s.id !== shopId);
      try {
        localStorage.setItem("axium_rejected_shops", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const saveShopExpiration = (shopId: string, expiresAt: string) => {
    setShopExpirations((prev) => {
      const updated = { ...prev, [shopId]: expiresAt };
      try {
        localStorage.setItem("axium_shop_expirations", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push("/auth/login");
        return;
      }
      if (!isSuperAdmin) {
        router.push("/dashboard");
        return;
      }
      loadAdminData();
      checkPing();
    }
  }, [isAuthenticated, isSuperAdmin, authLoading]);

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // 1. Approbation boutique
  const handleConfirmApprove = async () => {
    if (!approveModalShop) return;
    setActionLoadingId(`approve-${approveModalShop.id}`);
    try {
      const approvedRes = await adminService.approveShop(approveModalShop.id, approveDurationMonths);

      // Calculer ou enregistrer la date d'expiration accordée
      let expIso = approvedRes?.expires_at;
      if (!expIso) {
        const d = new Date();
        d.setMonth(d.getMonth() + approveDurationMonths);
        expIso = d.toISOString();
      }
      saveShopExpiration(approveModalShop.id, expIso);

      // Nettoyer automatiquement les clones/doublons créés par clics multiples
      const duplicates = pendingShops.filter(
        (s) =>
          s.id !== approveModalShop.id &&
          s.name?.trim().toLowerCase() === approveModalShop.name?.trim().toLowerCase() &&
          s.merchant_id === approveModalShop.merchant_id
      );
      if (duplicates.length > 0) {
        await Promise.allSettled(
          duplicates.map((d) => adminService.rejectShop(d.id, "Doublon de boutique automatique"))
        );
      }

      showToast("success", `La boutique "${approveModalShop.name}" a été approuvée avec succès.`);
      removeRejectedShop(approveModalShop.id);
      setApproveModalShop(null);
      await loadAdminData();
    } catch (err: any) {
      showToast("error", err?.message || "Échec de l'approbation.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // 2. Rejet boutique
  const handleConfirmReject = async () => {
    if (!rejectModalShop || !rejectionReason.trim()) return;
    setActionLoadingId(`reject-${rejectModalShop.id}`);
    try {
      const rejectedResult = await adminService.rejectShop(rejectModalShop.id, rejectionReason.trim());

      const rejectedShopData: Shop = {
        ...rejectModalShop,
        ...(rejectedResult || {}),
        status: "REJECTED",
        rejection_reason: rejectionReason.trim(),
        updated_at: new Date().toISOString(),
      };
      saveRejectedShop(rejectedShopData);

      // Rejeter également les doublons associés
      const duplicates = pendingShops.filter(
        (s) =>
          s.id !== rejectModalShop.id &&
          s.name?.trim().toLowerCase() === rejectModalShop.name?.trim().toLowerCase() &&
          s.merchant_id === rejectModalShop.merchant_id
      );
      if (duplicates.length > 0) {
        await Promise.allSettled(
          duplicates.map((d) => adminService.rejectShop(d.id, rejectionReason.trim()))
        );
      }

      showToast("success", `La boutique "${rejectModalShop.name}" a été rejetée.`);
      setRejectModalShop(null);
      setRejectionReason("");
      await loadAdminData();
    } catch (err: any) {
      showToast("error", err?.message || "Échec du rejet.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // 3. Suspendre boutique
  const handleSuspendShop = async (shop: Shop) => {
    if (!confirm(`Suspendre temporairement la boutique "${shop.name}" ?`)) return;
    setActionLoadingId(`suspend-${shop.id}`);
    try {
      await adminService.suspendShop(shop.id);
      showToast("success", `Boutique "${shop.name}" suspendue.`);
      await loadAdminData();
    } catch (err: any) {
      showToast("error", err?.message || "Échec de la suspension.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // 4. Bloquer boutique
  const handleBlockShop = async (shop: Shop) => {
    if (!confirm(`Bloquer définitivement la boutique "${shop.name}" ?`)) return;
    setActionLoadingId(`block-${shop.id}`);
    try {
      await adminService.blockShop(shop.id);
      showToast("success", `Boutique "${shop.name}" bloquée.`);
      await loadAdminData();
    } catch (err: any) {
      showToast("error", err?.message || "Échec du blocage.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // 5. Renouveler boutique
  const handleConfirmRenew = async () => {
    if (!renewModalShop) return;
    setActionLoadingId(`renew-${renewModalShop.id}`);
    try {
      const renewedRes = await adminService.renewShop(renewModalShop.id, renewMonths);

      let expIso = renewedRes?.expires_at;
      if (!expIso) {
        const currentExp = computeShopExpiration(renewModalShop, shopExpirations);
        const baseDate = currentExp ? new Date(currentExp) : new Date();
        const d = isNaN(baseDate.getTime()) ? new Date() : baseDate;
        d.setMonth(d.getMonth() + renewMonths);
        expIso = d.toISOString();
      }
      saveShopExpiration(renewModalShop.id, expIso);

      showToast("success", `Boutique "${renewModalShop.name}" renouvelée pour ${renewMonths} mois.`);
      setRenewModalShop(null);
      await loadAdminData();
    } catch (err: any) {
      showToast("error", err?.message || "Échec du renouvellement.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // 6. Bloquer produit
  const handleConfirmBlockProduct = async () => {
    if (!blockProductModal || !productBlockReason.trim()) return;
    setActionLoadingId(`block-p-${blockProductModal.id}`);
    try {
      await adminService.blockProduct(blockProductModal.id, productBlockReason.trim());
      showToast("success", `Produit "${blockProductModal.name}" bloqué.`);
      setBlockProductModal(null);
      setProductBlockReason("");
      await loadAdminData();
    } catch (err: any) {
      showToast("error", err?.message || "Échec du blocage du produit.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // 7. Débloquer produit
  const handleUnblockProduct = async (product: Product) => {
    setActionLoadingId(`unblock-p-${product.id}`);
    try {
      await adminService.unblockProduct(product.id);
      showToast("success", `Produit "${product.name}" débloqué.`);
      await loadAdminData();
    } catch (err: any) {
      showToast("error", err?.message || "Échec du déblocage.");
    } finally {
      setActionLoadingId(null);
    }
  };

  // 8. Synchronisation des boutiques expirées
  const handleSyncExpired = async () => {
    setActionLoadingId("sync-expired");
    try {
      const res = await adminService.syncExpiredShops();
      showToast("success", res.message || "Boutiques expirées synchronisées.");
      await loadAdminData();
    } catch (err: any) {
      showToast("error", err?.message || "Échec de la synchronisation.");
    } finally {
      setActionLoadingId(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <LoadingSpinner size="lg" label="Chargement de l'espace administration..." />
      </div>
    );
  }

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredPendingShops = pendingShops.filter((s) => {
    if (!normalizedSearch) return true;
    return (
      s.name?.toLowerCase().includes(normalizedSearch) ||
      s.slug?.toLowerCase().includes(normalizedSearch) ||
      s.description?.toLowerCase().includes(normalizedSearch)
    );
  });

  const filteredRejectedShops = rejectedShops.filter((s) => {
    if (!normalizedSearch) return true;
    return (
      s.name?.toLowerCase().includes(normalizedSearch) ||
      s.slug?.toLowerCase().includes(normalizedSearch) ||
      s.rejection_reason?.toLowerCase().includes(normalizedSearch)
    );
  });

  const filteredAllShops = allShops.filter((s) => {
    if (!normalizedSearch) return true;
    return (
      s.name?.toLowerCase().includes(normalizedSearch) ||
      s.slug?.toLowerCase().includes(normalizedSearch) ||
      s.description?.toLowerCase().includes(normalizedSearch) ||
      s.status?.toLowerCase().includes(normalizedSearch)
    );
  });

  const filteredAllProducts = allProducts.filter((p) => {
    if (!normalizedSearch) return true;
    return (
      p.name?.toLowerCase().includes(normalizedSearch) ||
      p.slug?.toLowerCase().includes(normalizedSearch) ||
      p.shop_name?.toLowerCase().includes(normalizedSearch) ||
      p.category_name?.toLowerCase().includes(normalizedSearch) ||
      (p.blocked_reason && p.blocked_reason.toLowerCase().includes(normalizedSearch))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast toast-top toast-end z-50">
          <div
            className={`alert ${
              toastMessage.type === "success" ? "alert-success text-white" : "alert-error"
            } rounded-2xl shadow-lg text-xs font-semibold py-3 flex items-center gap-2`}
          >
            {toastMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* En-tête Administration */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-base-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
              Console d&apos;Administration
            </h1>
            <span className="badge badge-error badge-sm gap-1 text-white font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              SUPER_ADMIN
            </span>
          </div>
          <p className="text-xs sm:text-sm text-base-content/60 mt-1">
            Modération des boutiques, validation des demandes d&apos;ouverture et surveillance du catalogue.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSyncExpired}
            disabled={actionLoadingId === "sync-expired"}
            className="btn btn-outline btn-sm rounded-xl text-xs gap-1 font-semibold"
            title="Vérifier et marquer les boutiques expirées"
          >
            <RotateCw className={`w-3.5 h-3.5 ${actionLoadingId === "sync-expired" ? "animate-spin" : ""}`} />
            <span>Sync Expirées</span>
          </button>

          <button
            type="button"
            onClick={loadAdminData}
            className="btn btn-ghost btn-circle btn-sm"
            title="Rafraîchir les données"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation par Onglets & Barre de recherche */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-base-200 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("pending")}
            className={`btn btn-sm rounded-xl text-xs font-semibold relative ${
              activeTab === "pending" ? "btn-primary" : "btn-ghost"
            }`}
          >
            En attente de validation
            {pendingShops.length > 0 && (
              <span className="badge badge-error badge-xs ml-1 font-bold text-white">
                {pendingShops.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("rejected")}
            className={`btn btn-sm rounded-xl text-xs font-semibold relative ${
              activeTab === "rejected" ? "btn-primary" : "btn-ghost"
            }`}
          >
            Boutiques rejetées
            {rejectedShops.length > 0 && (
              <span className="badge badge-error badge-xs ml-1 font-bold text-white">
                {rejectedShops.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("shops")}
            className={`btn btn-sm rounded-xl text-xs font-semibold ${
              activeTab === "shops" ? "btn-primary" : "btn-ghost"
            }`}
          >
            Toutes les boutiques ({allShops.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`btn btn-sm rounded-xl text-xs font-semibold ${
              activeTab === "products" ? "btn-primary" : "btn-ghost"
            }`}
          >
            Articles & Modération ({allProducts.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("system")}
            className={`btn btn-sm rounded-xl text-xs font-semibold ${
              activeTab === "system" ? "btn-primary" : "btn-ghost"
            }`}
          >
            État système & santé
          </button>
        </div>

        {/* Barre de Recherche Admin */}
        {activeTab !== "system" && (
          <div className="relative w-full lg:w-72 flex-shrink-0">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                activeTab === "products"
                  ? "Rechercher un article..."
                  : "Rechercher une boutique..."
              }
              className="input input-sm input-bordered w-full pl-8 pr-8 rounded-xl text-xs bg-base-100 placeholder:text-base-content/40 focus:border-primary focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content p-0.5"
                title="Effacer la recherche"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── 1. BOUTIQUES EN ATTENTE DE VALIDATION ────────────────────── */}
      {activeTab === "pending" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Demandes d&apos;approbation de boutiques</h2>
            <span className="text-xs text-base-content/60">
              {pendingShops.length} en attente
            </span>
          </div>

          {pendingShops.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-base-100 border border-base-200 space-y-2">
              <CheckCircle2 className="w-12 h-12 text-success mx-auto" />
              <h3 className="font-bold text-base">Aucune demande en attente</h3>
              <p className="text-xs text-base-content/60">
                Toutes les boutiques créées ont été examinées par l&apos;équipe.
              </p>
            </div>
          ) : filteredPendingShops.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-base-100 border border-base-200 space-y-2">
              <Search className="w-10 h-10 text-base-content/30 mx-auto" />
              <h3 className="font-bold text-base">Aucun résultat</h3>
              <p className="text-xs text-base-content/60">
                Aucune boutique en attente ne correspond à &quot;{searchTerm}&quot;.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-base-200 bg-base-100">
              <table className="table table-sm">
                <thead>
                  <tr className="bg-base-200/50 text-xs">
                    <th>Boutique</th>
                    <th>Date de création</th>
                    <th>Statut</th>
                    <th className="text-right">Décision modération</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPendingShops.map((shop) => (
                    <tr key={shop.id} className="hover:bg-base-200/30">
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-base-200 overflow-hidden flex-shrink-0">
                            {shop.logo_url ? (
                              <img
                                src={shop.logo_url}
                                alt={shop.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-primary">
                                <Store className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-sm">{shop.name}</div>
                            <div className="text-xs text-base-content/50 truncate max-w-sm">
                              {shop.description || "Aucune description fournie"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="text-xs text-base-content/70">
                        {formatDate(shop.created_at)}
                      </td>
                      <td>
                        <span className="badge badge-warning badge-sm text-xs font-semibold whitespace-nowrap">
                          En attente
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setApproveModalShop(shop);
                              setApproveDurationMonths(6);
                            }}
                            className="btn btn-success btn-xs text-white rounded-lg gap-1 font-semibold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approuver</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setRejectModalShop(shop);
                              setRejectionReason("");
                            }}
                            className="btn btn-error btn-outline btn-xs rounded-lg gap-1 font-semibold"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Rejeter</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── 2. BOUTIQUES REJETÉES ────────────────────────────────────── */}
      {activeTab === "rejected" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Boutiques rejetées</h2>
              <p className="text-xs text-base-content/60">
                Historique des demandes d&apos;inscription refusées par l&apos;administration avec le motif de refus.
              </p>
            </div>
            <span className="text-xs text-base-content/60 font-medium">
              {rejectedShops.length} boutique{rejectedShops.length > 1 ? "s" : ""}
            </span>
          </div>

          {rejectedShops.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-base-100 border border-base-200 space-y-2">
              <CheckCircle2 className="w-12 h-12 text-success mx-auto" />
              <h3 className="font-bold text-base">Aucune boutique rejetée</h3>
              <p className="text-xs text-base-content/60">
                Toutes les boutiques examinées ont été validées ou sont en cours de traitement.
              </p>
            </div>
          ) : filteredRejectedShops.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-base-100 border border-base-200 space-y-2">
              <Search className="w-10 h-10 text-base-content/30 mx-auto" />
              <h3 className="font-bold text-base">Aucun résultat</h3>
              <p className="text-xs text-base-content/60">
                Aucune boutique rejetée ne correspond à &quot;{searchTerm}&quot;.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-base-200 bg-base-100">
              <table className="table table-sm">
                <thead>
                  <tr className="bg-base-200/50 text-xs">
                    <th>Boutique</th>
                    <th>Date</th>
                    <th>Statut</th>
                    <th>Motif du rejet</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRejectedShops.map((shop) => (
                    <tr key={shop.id} className="hover:bg-base-200/30">
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-base-200 overflow-hidden flex-shrink-0">
                            {shop.logo_url ? (
                              <img
                                src={shop.logo_url}
                                alt={shop.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-primary">
                                <Store className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-sm">{shop.name}</div>
                            <div className="text-xs text-base-content/50 truncate max-w-xs">
                              {shop.description || "Aucune description fournie"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="text-xs text-base-content/70 whitespace-nowrap">
                        {formatDate(shop.updated_at || shop.created_at)}
                      </td>
                      <td>
                        <span className="badge badge-error badge-sm text-xs font-semibold text-white whitespace-nowrap">
                          Rejetée
                        </span>
                      </td>
                      <td>
                        <div className="max-w-md">
                          <p className="text-xs text-error font-medium bg-error/10 border border-error/20 rounded-lg px-2.5 py-1.5 inline-block">
                            {shop.rejection_reason || "Aucun motif spécifié"}
                          </p>
                        </div>
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setApproveModalShop(shop);
                              setApproveDurationMonths(6);
                            }}
                            className="btn btn-success btn-xs text-white rounded-lg gap-1 font-semibold"
                            title="Réexaminer et approuver cette boutique"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Réexaminer</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── 3. TOUTES LES BOUTIQUES ──────────────────────────────────── */}
      {activeTab === "shops" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Catalogue complet des boutiques</h2>
          </div>

          {filteredAllShops.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-base-100 border border-base-200 space-y-2">
              <Search className="w-10 h-10 text-base-content/30 mx-auto" />
              <h3 className="font-bold text-base">Aucune boutique trouvée</h3>
              <p className="text-xs text-base-content/60">
                {searchTerm
                  ? `Aucun résultat pour "${searchTerm}".`
                  : "Aucune boutique enregistrée pour le moment."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-base-200 bg-base-100">
              <table className="table table-sm">
                <thead>
                  <tr className="bg-base-200/50 text-xs">
                    <th>Boutique</th>
                    <th>Statut</th>
                    <th>Expiration</th>
                    <th>Créée le</th>
                    <th className="text-right">Actions admin</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAllShops.map((shop) => {
                  const statusInfo = getShopStatusInfo(shop.status);
                  const isActionLoading =
                    actionLoadingId === `suspend-${shop.id}` ||
                    actionLoadingId === `block-${shop.id}`;

                  return (
                    <tr key={shop.id} className="hover:bg-base-200/30">
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-base-200 overflow-hidden flex-shrink-0">
                            {shop.logo_url ? (
                              <img src={shop.logo_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Store className="w-4 h-4 text-primary m-auto" />
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-sm block">{shop.name}</span>
                            <span className="text-xs text-base-content/50">slug: {shop.slug}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-sm text-xs font-semibold whitespace-nowrap ${statusInfo.badgeClass}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="text-xs text-base-content/70 whitespace-nowrap">
                        {(() => {
                          const expDate = computeShopExpiration(shop, shopExpirations);
                          return expDate ? formatDate(expDate) : "—";
                        })()}
                      </td>
                      <td className="text-xs text-base-content/70">
                        {formatDate(shop.created_at)}
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setRenewModalShop(shop);
                              setRenewMonths(3);
                            }}
                            className="btn btn-ghost btn-xs text-primary gap-1"
                            title="Renouveler la boutique"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Renouveler</span>
                          </button>

                          {shop.status === "ACTIVE" && (
                            <button
                              type="button"
                              disabled={isActionLoading}
                              onClick={() => handleSuspendShop(shop)}
                              className="btn btn-ghost btn-xs text-warning"
                              title="Suspendre la boutique"
                            >
                              Suspendre
                            </button>
                          )}

                          {shop.status !== "BLOCKED" && (
                            <button
                              type="button"
                              disabled={isActionLoading}
                              onClick={() => handleBlockShop(shop)}
                              className="btn btn-ghost btn-xs text-error"
                              title="Bloquer la boutique"
                            >
                              Bloquer
                            </button>
                          )}

                          <Link
                            href={`/boutiques/${shop.slug || shop.id}`}
                            className="btn btn-ghost btn-xs text-base-content/70"
                            title="Voir la vitrine"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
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

      {/* ── 3. MODÉRATION DES ARTICLES ───────────────────────────────── */}
      {activeTab === "products" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Modération des articles en vente</h2>
          </div>

          {filteredAllProducts.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-base-100 border border-base-200 space-y-2">
              <Search className="w-10 h-10 text-base-content/30 mx-auto" />
              <h3 className="font-bold text-base">Aucun article trouvé</h3>
              <p className="text-xs text-base-content/60">
                {searchTerm
                  ? `Aucun article ne correspond à "${searchTerm}".`
                  : "Aucun article disponible pour la modération."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-base-200 bg-base-100">
              <table className="table table-sm">
                <thead>
                  <tr className="bg-base-200/50 text-xs">
                    <th>Article</th>
                    <th>Prix</th>
                    <th>Statut</th>
                    <th>Bloqué</th>
                    <th className="text-right">Actions modération</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAllProducts.map((prod) => {
                  const statusInfo = getProductStatusInfo(prod.status || (prod.is_blocked ? "ARCHIVED" : "ACTIVE"));

                  return (
                    <tr key={prod.id} className="hover:bg-base-200/30">
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-base-200 overflow-hidden flex-shrink-0">
                            {prod.images?.[0]?.url ? (
                              <img src={prod.images[0].url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-4 h-4 text-primary m-auto" />
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-sm block">{prod.name}</span>
                            <span className="text-xs text-base-content/50">{prod.shop_name || "Boutique"}</span>
                          </div>
                        </div>
                      </td>
                      <td className="font-bold text-xs tabular-nums whitespace-nowrap">
                        {formatPrice(prod.price, prod.currency)}
                      </td>
                      <td>
                        <span className={`badge badge-sm text-xs font-semibold whitespace-nowrap ${statusInfo.badgeClass}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td>
                        {prod.is_blocked ? (
                          <div className="flex flex-col gap-1 max-w-[200px]">
                            <span className="badge badge-error badge-sm text-xs font-bold text-white whitespace-nowrap w-fit">
                              Bloqué
                            </span>
                            {prod.blocked_reason && (
                              <span
                                className="text-[11px] text-error font-medium line-clamp-2 leading-tight"
                                title={prod.blocked_reason}
                              >
                                {prod.blocked_reason}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="badge badge-success/20 text-success border border-success/30 badge-sm text-xs font-semibold whitespace-nowrap">
                            Non
                          </span>
                        )}
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {prod.is_blocked ? (
                            <button
                              type="button"
                              onClick={() => handleUnblockProduct(prod)}
                              className="btn btn-success btn-xs text-white rounded-lg font-semibold"
                            >
                              Débloquer
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setBlockProductModal(prod);
                                setProductBlockReason("");
                              }}
                              className="btn btn-error btn-outline btn-xs rounded-lg font-semibold gap-1"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Bloquer</span>
                            </button>
                          )}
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

      {/* ── 4. ÉTAT DU SYSTÈME & SANTÉ ───────────────────────────────── */}
      {activeTab === "system" && (
        <div className="space-y-6 max-w-xl">
          <div className="p-6 rounded-3xl bg-base-100 border border-base-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Santé de l&apos;API FastAPI
            </h2>

            <div className="flex items-center justify-between p-4 rounded-2xl bg-base-200/50">
              <span className="text-xs font-medium">Statut API Backend</span>
              {apiHealth?.ok ? (
                <span className="badge badge-success badge-sm text-white font-bold gap-1">
                  Opérationnel ({apiHealth.latencyMs} ms)
                </span>
              ) : (
                <span className="badge badge-error badge-sm text-white font-bold">
                  Hors ligne ou erreur
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={checkPing}
              className="btn btn-outline btn-sm rounded-xl gap-1 text-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Tester la connectivité
            </button>
          </div>
        </div>
      )}

      {/* ── MODAL APPROBATION BOUTIQUE ───────────────────────────────── */}
      {approveModalShop && (
        <div className="modal modal-open">
          <div className="modal-box rounded-3xl space-y-4">
            <h3 className="font-bold text-lg">
              Approuver la boutique &quot;{approveModalShop.name}&quot;
            </h3>
            <p className="text-xs text-base-content/70">
              Choisissez la durée d&apos;activité initiale accordée à cette boutique (de 1 à 12 mois).
            </p>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Durée d&apos;activité (mois)</label>
              <input
                type="number"
                min="1"
                max="12"
                value={approveDurationMonths}
                onChange={(e) => setApproveDurationMonths(parseInt(e.target.value, 10) || 1)}
                className="input input-bordered w-full rounded-xl"
              />
            </div>

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setApproveModalShop(null)}
                className="btn btn-ghost rounded-xl text-xs"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmApprove}
                className="btn btn-success text-white rounded-xl text-xs font-bold"
              >
                Confirmer l&apos;approbation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL REJET BOUTIQUE ─────────────────────────────────────── */}
      {rejectModalShop && (
        <div className="modal modal-open">
          <div className="modal-box rounded-3xl space-y-4">
            <h3 className="font-bold text-lg text-error">
              Rejeter la boutique &quot;{rejectModalShop.name}&quot;
            </h3>
            <p className="text-xs text-base-content/70">
              Indiquez le motif précis du rejet afin d&apos;informer le commerçant.
            </p>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Motif du rejet *</label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Ex: Informations incomplètes, logo non conforme, etc."
                className="textarea textarea-bordered w-full rounded-xl text-sm"
                rows={3}
                required
              />
            </div>

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setRejectModalShop(null)}
                className="btn btn-ghost rounded-xl text-xs"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={!rejectionReason.trim()}
                onClick={handleConfirmReject}
                className="btn btn-error text-white rounded-xl text-xs font-bold"
              >
                Confirmer le rejet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL RENOUVELLEMENT BOUTIQUE ────────────────────────────── */}
      {renewModalShop && (
        <div className="modal modal-open">
          <div className="modal-box rounded-3xl space-y-4">
            <h3 className="font-bold text-lg">
              Renouveler la boutique &quot;{renewModalShop.name}&quot;
            </h3>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Mois supplémentaires (1 à 12)</label>
              <input
                type="number"
                min="1"
                max="12"
                value={renewMonths}
                onChange={(e) => setRenewMonths(parseInt(e.target.value, 10) || 1)}
                className="input input-bordered w-full rounded-xl"
              />
            </div>
            <div className="modal-action">
              <button
                type="button"
                onClick={() => setRenewModalShop(null)}
                className="btn btn-ghost rounded-xl text-xs"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmRenew}
                className="btn btn-primary rounded-xl text-xs font-bold"
              >
                Prolonger
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL BLOCAGE PRODUIT ────────────────────────────────────── */}
      {blockProductModal && (
        <div className="modal modal-open">
          <div className="modal-box rounded-3xl space-y-4">
            <h3 className="font-bold text-lg text-error">
              Bloquer l&apos;article &quot;{blockProductModal.name}&quot;
            </h3>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Motif du blocage</label>
              <textarea
                value={productBlockReason}
                onChange={(e) => setProductBlockReason(e.target.value)}
                placeholder="Ex: Article interdit à la vente, contrefaçon..."
                className="textarea textarea-bordered w-full rounded-xl text-sm"
                rows={3}
                required
              />
            </div>
            <div className="modal-action">
              <button
                type="button"
                onClick={() => setBlockProductModal(null)}
                className="btn btn-ghost rounded-xl text-xs"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={!productBlockReason.trim()}
                onClick={handleConfirmBlockProduct}
                className="btn btn-error text-white rounded-xl text-xs font-bold"
              >
                Bloquer l&apos;article
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
