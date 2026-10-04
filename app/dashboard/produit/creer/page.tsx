"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Store,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Upload,
  X,
  Camera,
  Tag,
} from "lucide-react";
import { merchantService } from "@/services/merchant.service";
import { produitService } from "@/services/produit.service";
import { mediaUploader } from "@/lib/media/uploader";
import { mediaApi } from "@/lib/api/media";
import { ProductImageUploader } from "@/components/products/ProductImageUploader";
import { type Category, type Currency, type Product, type Shop } from "@/types/api.types";
import { Input, Button, LoadingSpinner } from "@/components/ui";

export default function CreateProduitPage() {
  const router = useRouter();

  const [ownedShops, setOwnedShops] = useState<Shop[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [existingProducts, setExistingProducts] = useState<Product[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Formulaire Produit
  const [shopId, setShopId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState<Currency>("CDF");
  const [stockQuantity, setStockQuantity] = useState("1");
  const [status, setStatus] = useState<"DRAFT" | "ACTIVE">("ACTIVE");
  const [description, setDescription] = useState("");

  // Photos sélectionnées en attente de publication (max 5)
  const [pendingPhotos, setPendingPhotos] = useState<File[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchInitialData = async () => {
      setLoadingInitial(true);
      try {
        const [shopsData, catsData, prodsData] = await Promise.all([
          merchantService.listShops().catch(() => []),
          produitService.getCategories().catch(() => []),
          produitService.list({ limit: 100 }).catch(() => []),
        ]);

        setOwnedShops(shopsData);
        setCategories(catsData);
        setExistingProducts(prodsData);

        if (shopsData.length > 0) {
          setShopId(shopsData[0].id);
        }
        if (catsData.length > 0) {
          setCategoryId(catsData[0].id);
        }
      } catch {
        setError("Erreur de communication avec le serveur.");
      } finally {
        setLoadingInitial(false);
      }
    };

    fetchInitialData();
  }, []);

  const handleNameChange = (val: string) => {
    setName(val);
    const generated = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setSlug(generated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || success) return;

    if (!shopId) {
      setError("Veuillez sélectionner une boutique pour cet article.");
      return;
    }

    const trimmedName = name.trim();
    if (!trimmedName || !price) {
      setError("Le nom de l'article et son prix sont obligatoires.");
      return;
    }

    // Vérification anti-doublon dans la boutique
    const isDuplicate = existingProducts.some(
      (p) =>
        p.name?.trim().toLowerCase() === trimmedName.toLowerCase() &&
        p.shop_id === shopId
    );
    if (isDuplicate) {
      setError(`Un article nommé "${trimmedName}" existe déjà dans cette boutique. Veuillez choisir un autre nom.`);
      return;
    }

    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      setError("Le prix doit être un nombre positif valide.");
      return;
    }

    const numericStock = parseInt(stockQuantity, 10);

    setSubmitting(true);
    setError(null);

    try {
      // 1. Création de l'article avec FastAPI (Section 37)
      const product = await merchantService.createProduct({
        shop_id: shopId,
        category_id: categoryId || undefined,
        name: trimmedName,
        slug: slug.trim() || undefined,
        price: numericPrice,
        currency,
        stock_quantity: isNaN(numericStock) ? 0 : numericStock,
        status,
        description: description.trim() || undefined,
      });

      // 2. Upload direct vers ImageKit ou fallback immédiat FastAPI
      if (product?.id && pendingPhotos.length > 0) {
        for (let i = 0; i < pendingPhotos.length; i++) {
          const file = pendingPhotos[i];
          try {
            // Upload direct vers ImageKit (ne fait pas transiter inutilement par FastAPI)
            const uploadedMedia = await mediaUploader.upload(file, {
              folder: "products",
            });

            // Enregistrement de la relation dans AXIUMarket
            await mediaApi.attachProductImage(product.id, {
              url: uploadedMedia.url,
              file_id: uploadedMedia.fileId,
              imagekit_file_id: uploadedMedia.fileId,
              file_name: uploadedMedia.fileName,
              width: uploadedMedia.width,
              height: uploadedMedia.height,
              sort_order: i,
            });
          } catch (uploadErr) {
            console.warn(`Échec upload direct cloud image ${i + 1}, utilisation fallback FastAPI:`, uploadErr);
            try {
              await merchantService.addProductImage(product.id, file, {
                sort_order: i,
              });
            } catch (fallbackErr) {
              console.warn(`Échec du téléversement de l'image ${i + 1}:`, fallbackErr);
            }
          }
        }
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } catch (err: any) {
      setError(
        err?.message || "Erreur lors de la création de l'article. Vérifiez vos données."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="md" label="Chargement de vos boutiques..." />
      </div>
    );
  }

  if (ownedShops.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
          <Store className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold">Créez d&apos;abord une boutique</h2>
        <p className="text-xs text-base-content/70">
          Chaque article doit être rattaché à l&apos;une de vos boutiques. Veuillez d&apos;abord créer votre vitrine.
        </p>
        <Link
          href="/dashboard/boutique/creer"
          className="btn btn-primary rounded-xl font-bold px-6 text-sm"
        >
          Créer une boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link
        href="/dashboard"
        className="btn btn-ghost btn-sm rounded-xl gap-2 text-base-content/75 hover:text-base-content"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Retour au tableau de bord</span>
      </Link>

      <div className="card bg-base-100 border border-base-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
        <div className="flex items-center gap-3.5 border-b border-base-200 pb-5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-base-content tracking-tight">
              Ajouter un article en vitrine
            </h1>
            <p className="text-xs text-base-content/60">
              Renseignez les détails de l&apos;article pour que les acheteurs puissent vous contacter sur WhatsApp.
            </p>
          </div>
        </div>

        {error && (
          <div className="alert alert-error text-xs rounded-xl py-2.5 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success text-xs rounded-xl py-3 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span className="font-bold">
              Article enregistré avec succès ! Redirection vers le tableau de bord...
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Sélection de la boutique & Catégorie */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-base-content/80 flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-primary" />
                Boutique de vente *
              </label>
              <select
                value={shopId}
                onChange={(e) => setShopId(e.target.value)}
                className="select select-bordered w-full rounded-xl text-sm"
                required
              >
                {ownedShops.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-base-content/80 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-primary" />
                Rayon / Catégorie
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="select select-bordered w-full rounded-xl text-sm"
              >
                <option value="">Sélectionner une catégorie</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Nom & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Nom de l'article *"
              type="text"
              placeholder="Ex: Chemise manches longues homme"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
            />

            <Input
              label="Identifiant URL (slug)"
              type="text"
              placeholder="ex: chemise-manches-longues"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
          </div>

          {/* Prix, Devise, Stock & Statut */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="col-span-1">
              <Input
                label="Prix *"
                type="number"
                step="0.01"
                min="0"
                placeholder="25000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1 col-span-1">
              <label className="text-xs font-semibold text-base-content/80">Devise</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="select select-bordered w-full rounded-xl text-sm"
              >
                <option value="CDF">CDF (Franc congolais)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>

            <div className="col-span-1">
              <Input
                label="Quantité en stock"
                type="number"
                min="0"
                placeholder="10"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
              />
            </div>

            <div className="space-y-1 col-span-1">
              <label className="text-xs font-semibold text-base-content/80">Statut</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="select select-bordered w-full rounded-xl text-sm"
              >
                <option value="ACTIVE">En vente directe</option>
                <option value="DRAFT">Brouillon</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-base-content/80">
              Description complète de l&apos;article
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Indiquez les tailles, couleurs disponibles, matières, état, etc."
              className="textarea textarea-bordered w-full rounded-xl text-sm"
              rows={4}
            />
          </div>

          {/* Photos de l'article (Max 5) via le composant d'upload professionnel */}
          <div className="pt-2 border-t border-base-200">
            <ProductImageUploader
              onPendingFilesChange={setPendingPhotos}
              disabled={submitting || success}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            isLoading={submitting}
            disabled={submitting || success}
            fullWidth
            className="rounded-xl font-bold py-3 mt-4"
          >
            {submitting ? "Publication en cours..." : "Publier l'article"}
          </Button>
        </form>
      </div>
    </div>
  );
}
