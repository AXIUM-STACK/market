"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Store,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Camera,
} from "lucide-react";
import { merchantService } from "@/services/merchant.service";
import { boutiqueService } from "@/services/boutique.service";
import { mediaUploader } from "@/lib/media/uploader";
import { mediaApi } from "@/lib/api/media";
import { ShopLogoUploader } from "@/components/shops/ShopLogoUploader";
import { ShopCoverUploader } from "@/components/shops/ShopCoverUploader";
import { Input, Button } from "@/components/ui";
import { slugify, sanitizeSlugInput } from "@/utils/format";
import type { Shop } from "@/types/api.types";

export default function CreateBoutiquePage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [description, setDescription] = useState("");

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const [existingShops, setExistingShops] = useState<Shop[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchExisting = async () => {
      try {
        const [mShops, pShops] = await Promise.allSettled([
          merchantService.listShops(),
          boutiqueService.list({ limit: 100 }),
        ]);
        const listM = mShops.status === "fulfilled" ? mShops.value : [];
        const listP = pShops.status === "fulfilled" ? pShops.value : [];
        setExistingShops([...listM, ...listP]);
      } catch (err) {
        console.warn("Erreur chargement boutiques:", err);
      }
    };
    fetchExisting();
  }, []);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isSlugManual) {
      setSlug(slugify(val));
    }
  };

  const handleSlugChange = (val: string) => {
    const cleaned = sanitizeSlugInput(val);
    setSlug(cleaned);
    if (!cleaned) {
      setIsSlugManual(false);
      setSlug(slugify(name));
    } else {
      setIsSlugManual(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || success) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Le nom de la boutique est obligatoire.");
      return;
    }

    // Vérification de doublon de nom de boutique
    const isDuplicate = existingShops.some(
      (s) => s.name?.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (isDuplicate) {
      setError(`Une boutique nommée "${trimmedName}" existe déjà. Veuillez choisir un autre nom.`);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Auto-complétion avec le nom si le slug est vide
      const cleanSlug = slugify(slug || name);

      // 1. Création de la boutique (statut initial PENDING_APPROVAL)
      const shop = await merchantService.createShop({
        name: trimmedName,
        slug: cleanSlug || undefined,
        description: description.trim() || undefined,
      });

      // 2. Upload direct vers ImageKit ou fallback immédiat FastAPI
      if (shop?.id) {
        if (logoFile) {
          try {
            const uploadedLogo = await mediaUploader.upload(logoFile, {
              folder: "shops",
            });
            await mediaApi.attachShopImage(shop.id, {
              role: "logo",
              url: uploadedLogo.url,
              file_id: uploadedLogo.fileId,
            });
          } catch (uploadErr) {
            console.warn("Échec upload direct cloud logo, utilisation fallback FastAPI:", uploadErr);
            try {
              await merchantService.uploadShopImage(shop.id, logoFile, "logo");
            } catch (fallbackErr) {
              console.warn("Échec du téléversement du logo:", fallbackErr);
            }
          }
        }

        if (coverFile) {
          try {
            const uploadedCover = await mediaUploader.upload(coverFile, {
              folder: "shops",
            });
            await mediaApi.attachShopImage(shop.id, {
              role: "cover",
              url: uploadedCover.url,
              file_id: uploadedCover.fileId,
            });
          } catch (uploadErr) {
            console.warn("Échec upload direct cloud couverture, utilisation fallback FastAPI:", uploadErr);
            try {
              await merchantService.uploadShopImage(shop.id, coverFile, "cover");
            } catch (fallbackErr) {
              console.warn("Échec du téléversement de la couverture:", fallbackErr);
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
        err?.message || "Erreur lors de la création de la boutique. Vérifiez vos informations."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link
        href="/dashboard"
        className="btn btn-ghost btn-sm rounded-xl gap-2 text-base-content/75 hover:text-base-content"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Retour au tableau de bord</span>
      </Link>

      <div className="card bg-base-100 border border-base-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
        <div className="flex items-center gap-3.5 border-b border-base-200 pb-5">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-base-content tracking-tight">
              Créer une boutique
            </h1>
            <p className="text-xs text-base-content/60">
              Votre vitrine numérique sera soumise à validation avant d&apos;être visible publiquement.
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
          <div className="alert alert-success text-xs rounded-xl py-3 flex items-start gap-2">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold block">Boutique enregistrée avec succès !</span>
              <p className="text-[11px] opacity-90">
                Elle est en attente d&apos;approbation par l&apos;administration. Redirection vers votre tableau de bord...
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Nom officiel de la boutique *"
            type="text"
            placeholder="Ex: Mode & Style Kinshasa"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            disabled={submitting || success}
            required
          />

          <div className="space-y-1">
            <Input
              label="Identifiant URL (slug)"
              type="text"
              placeholder="ex: mode-style-kinshasa"
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              disabled={submitting || success}
              helperText={
                slug
                  ? `Lien public : market.axium.cc/boutiques/${slug}`
                  : "Se complète automatiquement à partir du nom de la boutique"
              }
            />
            {isSlugManual && (
              <button
                type="button"
                onClick={() => {
                  setIsSlugManual(false);
                  setSlug(slugify(name));
                }}
                className="text-xs text-primary hover:underline pl-1 inline-flex items-center gap-1 cursor-pointer"
              >
                ↻ Resynchroniser automatiquement avec le nom
              </button>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-base-content/80">
              Description de la boutique
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Présentez les spécialités de votre boutique, votre emplacement ou vos horaires..."
              className="textarea textarea-bordered w-full rounded-xl text-sm"
              rows={4}
              disabled={submitting || success}
            />
          </div>

          {/* Zones d'Upload : Logo & Couverture */}
          <div className="space-y-4 pt-2 border-t border-base-200">
            <ShopLogoUploader
              onFileChange={setLogoFile}
              disabled={submitting || success}
            />

            <ShopCoverUploader
              onFileChange={setCoverFile}
              disabled={submitting || success}
            />
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 text-xs flex items-start gap-2.5">
            <Clock className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
            <p>
              Conformément aux règles de la plateforme, toute nouvelle boutique passe par une étape de validation administrative avant d&apos;être visible dans le catalogue public.
            </p>
          </div>

          <Button
            type="submit"
            variant="primary"
            isLoading={submitting}
            disabled={submitting || success}
            fullWidth
            className="rounded-xl font-bold py-3"
          >
            {submitting ? "Création en cours..." : "Créer la boutique"}
          </Button>
        </form>
      </div>
    </div>
  );
}
