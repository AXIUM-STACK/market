"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  WifiOff,
  RotateCw,
  ShoppingBag,
  Heart,
  Home,
  Store,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot() {
  return navigator.onLine;
}

function getOnlineServerSnapshot() {
  return true;
}

export default function OfflinePage() {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(false);
  const [lastCheckMessage, setLastCheckMessage] = useState<string | null>(null);

  const isOnline = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    getOnlineServerSnapshot
  );

  const handleRetry = async () => {
    setIsChecking(true);
    setLastCheckMessage(null);

    // Vérifier si le navigateur dit qu'on est en ligne
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setTimeout(() => {
        setIsChecking(false);
        setLastCheckMessage(
          "Votre appareil est toujours hors ligne. Vérifiez vos données mobiles ou Wi-Fi."
        );
      }, 700);
      return;
    }

    // Ping rapide pour vérifier la connectivité réelle
    try {
      const response = await fetch("/favicon.ico", {
        method: "HEAD",
        cache: "no-store",
      });

      if (response.ok || response.status === 304) {
        setLastCheckMessage("Connexion rétablie ! Redirection en cours...");
        setTimeout(() => {
          if (window.history.length > 1) {
            router.back();
          } else {
            router.push("/");
          }
        }, 800);
      } else {
        setIsChecking(false);
        setLastCheckMessage("Connexion instable. Impossible d'atteindre le serveur.");
      }
    } catch {
      setIsChecking(false);
      setLastCheckMessage("Impossible d'atteindre Internet pour le moment.");
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full text-center space-y-6 bg-base-100 p-8 rounded-2xl border border-base-200 shadow-sm">
        {/* Icône animée */}
        <div className="relative mx-auto w-24 h-24 flex items-center justify-center rounded-full bg-amber-500/10 text-amber-600">
          <div className="absolute inset-0 rounded-full border border-amber-500/20 animate-pulse" />
          <WifiOff className="w-12 h-12" />
        </div>

        {/* Titre et Explication */}
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-neutral">
            Vous êtes hors connexion
          </h1>
          <p className="text-sm text-neutral/70 leading-relaxed">
            Certaines fonctionnalités interactives (commandes WhatsApp, recherches en direct) nécessitent Internet.
          </p>
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 text-left flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Astuce :</strong> Vous pouvez continuer à naviguer parmi les produits, boutiques et favoris que vous avez déjà consultés récemment.
            </span>
          </div>
        </div>

        {/* Message de statut du test */}
        {lastCheckMessage && (
          <div
            className={`text-xs p-3 rounded-lg flex items-center justify-center gap-2 ${
              isOnline
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-rose-50 text-rose-800 border border-rose-200"
            }`}
          >
            {isOnline ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            )}
            <span>{lastCheckMessage}</span>
          </div>
        )}

        {/* Bouton de Réessai */}
        <div className="pt-2">
          <button
            onClick={handleRetry}
            disabled={isChecking}
            className="btn btn-primary w-full gap-2 text-primary-content font-semibold shadow-md active:scale-98 transition-transform"
          >
            <RotateCw
              className={`w-4 h-4 ${isChecking ? "animate-spin" : ""}`}
            />
            {isChecking ? "Vérification en cours..." : "Réessayer la connexion"}
          </button>
        </div>

        {/* Raccourcis vers contenus disponibles en cache */}
        <div className="pt-4 border-t border-base-200">
          <p className="text-xs uppercase tracking-wider font-semibold text-neutral/50 mb-3">
            Pages potentiellement en mémoire
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <Link
              href="/"
              className="p-2.5 rounded-xl border border-base-200 hover:border-primary/50 hover:bg-base-200/50 flex items-center justify-center gap-2 text-neutral transition-colors"
            >
              <Home className="w-4 h-4 text-primary" />
              <span>Accueil</span>
            </Link>
            <Link
              href="/produits"
              className="p-2.5 rounded-xl border border-base-200 hover:border-primary/50 hover:bg-base-200/50 flex items-center justify-center gap-2 text-neutral transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-primary" />
              <span>Produits</span>
            </Link>
            <Link
              href="/boutiques"
              className="p-2.5 rounded-xl border border-base-200 hover:border-primary/50 hover:bg-base-200/50 flex items-center justify-center gap-2 text-neutral transition-colors"
            >
              <Store className="w-4 h-4 text-primary" />
              <span>Boutiques</span>
            </Link>
            <Link
              href="/favoris"
              className="p-2.5 rounded-xl border border-base-200 hover:border-primary/50 hover:bg-base-200/50 flex items-center justify-center gap-2 text-neutral transition-colors"
            >
              <Heart className="w-4 h-4 text-rose-500" />
              <span>Mes Favoris</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
