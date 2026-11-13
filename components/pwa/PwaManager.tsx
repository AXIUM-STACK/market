"use client";

import { useEffect, useState, useCallback, useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  WifiOff,
  Wifi,
  Download,
  RotateCw,
  X,
  Sparkles,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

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

export function PwaManager() {
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    getOnlineServerSnapshot
  );

  const [showReconnectedToast, setShowReconnectedToast] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [hasNewVersion, setHasNewVersion] = useState(false);
  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const prevOnlineRef = useRef(isOnline);

  // ─────────────────────────────────────────────────────────────────────────
  // 1. Enregistrement du Service Worker & Détection de mise à jour
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    // En environnement de développement, désactiver et nettoyer le Service Worker pour éviter les conflits de cache HMR et erreurs d'hydratation
    if (process.env.NODE_ENV === "development") {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
        }
      });
      if ("caches" in window) {
        caches.keys().then((names) => {
          for (const name of names) {
            if (name.startsWith("axiumarket-")) {
              caches.delete(name);
            }
          }
        });
      }
      return;
    }

    let refreshing = false;

    // Détection d'un rechargement provoqué par skipWaiting
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });

    const registerSW = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });

        // Cas 1 : un worker attend déjà
        if (registration.waiting) {
          waitingWorkerRef.current = registration.waiting;
          setHasNewVersion(true);
        }

        // Cas 2 : écoute lors d'un nouveau téléchargement en arrière-plan
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener("statechange", () => {
            if (
              newWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              waitingWorkerRef.current = newWorker;
              setHasNewVersion(true);
            }
          });
        });
      } catch (err) {
        // Enregistrement échoué (silencieux pour ne pas perturber l'utilisateur)
        console.warn("Échec d'enregistrement PWA Service Worker :", err);
      }
    };

    if (document.readyState === "complete") {
      registerSW();
    } else {
      window.addEventListener("load", registerSW);
      return () => window.removeEventListener("load", registerSW);
    }
  }, []);

  const handleUpdateApp = useCallback(() => {
    if (waitingWorkerRef.current) {
      waitingWorkerRef.current.postMessage({ type: "SKIP_WAITING" });
    }
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  // 2. Gestion de la reconnexion (Toast discret temporaire)
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!prevOnlineRef.current && isOnline) {
      setShowReconnectedToast(true);
      const timer = setTimeout(() => {
        setShowReconnectedToast(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
    prevOnlineRef.current = isOnline;
  }, [isOnline]);

  // ─────────────────────────────────────────────────────────────────────────
  // 3. Invite d'installation PWA intelligente (non intrusive)
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Ne pas afficher si déjà en mode standalone (déjà installée)
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    // Vérifier si l'utilisateur a ignoré l'invite récemment (dans les 7 derniers jours)
    const dismissedAt = localStorage.getItem("axium_pwa_dismissed_at");
    if (dismissedAt) {
      const elapsedDays =
        (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60 * 24);
      if (elapsedDays < 7) {
        return;
      }
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      setDeferredPrompt(promptEvent);

      // Délai agréable avant d'afficher la bannière (8 secondes)
      const timer = setTimeout(() => {
        setShowInstallPrompt(true);
      }, 8000);

      return () => clearTimeout(timer);
    };

    const handleAppInstalled = () => {
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setShowInstallPrompt(false);
      }
    } catch {
      // Ignorer les erreurs d'invite annulée
    } finally {
      setDeferredPrompt(null);
    }
  };

  const handleDismissInstall = () => {
    setShowInstallPrompt(false);
    try {
      localStorage.setItem("axium_pwa_dismissed_at", Date.now().toString());
    } catch {
      // Ignore localStorage errors
    }
  };

  return (
    <>
      {/* ───────────────────────────────────────────────────────────────── */}
      {/* 1. Bannière d'état Hors Connexion                                 */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {!isOnline && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed top-0 left-0 right-0 z-50 bg-neutral text-neutral-content px-4 py-2.5 shadow-md flex items-center justify-between text-xs sm:text-sm animate-in slide-in-from-top duration-300"
        >
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
            </span>
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-medium">
              Mode hors-ligne actif. Vous pouvez naviguer sur les contenus déjà consultés.
            </span>
          </div>
        </aside>
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* 2. Toast Connexion Rétablie                                       */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {showReconnectedToast && isOnline && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs sm:text-sm animate-in fade-in slide-in-from-bottom duration-300"
        >
          <Wifi className="w-4 h-4 shrink-0" />
          <span className="font-medium">Connexion rétablie</span>
          <button
            onClick={() => setShowReconnectedToast(false)}
            className="ml-2 hover:opacity-80 p-1"
            aria-label="Fermer la notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </aside>
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* 3. Toast Nouvelle version disponible                              */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {hasNewVersion && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:max-w-sm z-50 bg-base-100 text-base-content p-4 rounded-2xl border border-primary/30 shadow-2xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom duration-300"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-neutral">Mise à jour disponible</p>
              <p className="text-[11px] text-neutral/70">
                Une nouvelle version d&apos;AXIUMarket est prête.
              </p>
            </div>
          </div>
          <button
            onClick={handleUpdateApp}
            className="btn btn-xs btn-primary gap-1.5 shrink-0 text-primary-content font-semibold"
          >
            <RotateCw className="w-3 h-3" />
            Actualiser
          </button>
        </aside>
      )}

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* 4. Bannière d'installation PWA discrète et élégante               */}
      {/* ───────────────────────────────────────────────────────────────── */}
      {showInstallPrompt && deferredPrompt && (
        <aside
          role="dialog"
          aria-label="Installer l'application AXIUMarket"
          className="fixed bottom-20 md:bottom-6 left-3 right-3 md:left-auto md:right-6 md:max-w-md z-40 bg-base-100 p-4 rounded-2xl border border-base-200 shadow-2xl flex items-center gap-3.5 animate-in fade-in slide-in-from-bottom duration-300"
        >
          <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-base-200 shrink-0">
            <Image
              src="/icons/icon-192x192.png"
              alt="Logo AXIUMarket"
              fill
              className="object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xs sm:text-sm text-neutral truncate">
                Installer AXIUMarket
              </span>
              <span className="badge badge-xs badge-primary font-medium text-[10px]">
                App
              </span>
            </div>
            <p className="text-[11px] text-neutral/70 truncate">
              Accès rapide et fluide depuis votre écran d&apos;accueil.
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleInstallClick}
              className="btn btn-xs sm:btn-sm btn-primary gap-1 text-primary-content font-medium shadow-sm"
            >
              <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Installer</span>
            </button>
            <button
              onClick={handleDismissInstall}
              className="btn btn-xs sm:btn-sm btn-ghost btn-circle text-neutral/50 hover:text-neutral"
              aria-label="Fermer la suggestion"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
