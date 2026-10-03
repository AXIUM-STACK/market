"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  Store,
  ShieldCheck,
  Calendar,
  MessageCircle,
} from "lucide-react";
import { marchandService } from "@/services/marchand.service";
import { type PublicMerchant } from "@/types/api.types";
import { formatBio, formatDate } from "@/utils/format";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { LoadingSpinner, ErrorState } from "@/components/ui";

export default function MarchandProfilePage() {
  const params = useParams();
  const router = useRouter();
  const idOrUsername = params?.id as string;

  const [marchand, setMarchand] = useState<PublicMerchant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMarchand = async () => {
    if (!idOrUsername) return;
    setLoading(true);
    setError(null);
    try {
      const data = await marchandService.view(idOrUsername);
      setMarchand(data);
    } catch {
      setError("Impossible de charger le profil de ce marchand.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarchand();
  }, [idOrUsername]);

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/marchands");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" label="Chargement du profil marchand..." />
      </div>
    );
  }

  if (error || !marchand) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <ErrorState
          title="Marchand introuvable"
          message={error || "Le profil de ce marchand n'a pas été trouvé."}
          onRetry={loadMarchand}
        />
        <div className="text-center mt-6">
          <button
            type="button"
            onClick={handleBack}
            className="btn btn-ghost btn-sm gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour aux marchands
          </button>
        </div>
      </div>
    );
  }

  const avatarUrl = marchand.avatar_url || (marchand as any).profile_pic;
  const shops = marchand.shops || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6">
      <button
        type="button"
        onClick={handleBack}
        className="btn btn-ghost btn-sm rounded-xl gap-2 text-base-content/75 hover:text-base-content"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Retour</span>
      </button>

      {/* Profil Card */}
      <div className="rounded-3xl bg-base-100 border border-base-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-base-200 overflow-hidden border-4 border-primary/20 flex-shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={marchand.display_name || marchand.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                  <User className="w-10 h-10" />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
                  {marchand.display_name || marchand.username}
                </h1>
                {marchand.is_verified && (
                  <span className="badge badge-success badge-sm gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Vérifié
                  </span>
                )}
              </div>
              <p className="text-xs text-base-content/60 mt-0.5">
                @{marchand.username} · Inscrit le {formatDate(marchand.created_at)}
              </p>
            </div>
          </div>

          {/* Bouton WhatsApp */}
          {(marchand.whatsapp_url || marchand.whatsapp_number) && (
            <div className="w-full sm:w-auto">
              <WhatsAppButton
                directUrl={marchand.whatsapp_url}
                contact={marchand.whatsapp_number}
                message={`Bonjour ${marchand.display_name || marchand.username}, je vous contacte depuis AXIUMarket.`}
                label="Échanger sur WhatsApp"
                size="md"
                fullWidth
              />
            </div>
          )}
        </div>

        {/* Bio */}
        <div className="border-t border-base-200 pt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-base-content/50 mb-2">
            Biographie
          </h2>
          <p className="text-sm sm:text-base text-base-content/80 leading-relaxed whitespace-pre-line">
            {formatBio(marchand.bio)}
          </p>
        </div>

        {/* Boutiques gérées */}
        <div className="border-t border-base-200 pt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-base-content/50 mb-3">
            Boutiques associées ({shops.length})
          </h2>
          {shops.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {shops.map((shop) => (
                <Link
                  key={shop.id}
                  href={`/boutiques/${shop.slug || shop.id}`}
                  className="p-4 rounded-2xl bg-base-200/50 border border-base-200 hover:border-primary/50 hover:bg-base-200 transition-all flex items-center gap-3.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                    <Store className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-sm block truncate text-base-content">
                      {shop.name}
                    </span>
                    <span className="text-xs text-base-content/60 block truncate">
                      {shop.description || "Consulter la vitrine de la boutique"}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-base-content/60 italic">
              Ce marchand n&apos;a pas encore de boutique publique enregistrée.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
