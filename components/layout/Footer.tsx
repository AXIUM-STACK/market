"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingBag, Activity, ShieldCheck, FileText, CheckCircle2 } from "lucide-react";
import { apiClient } from "@/services/api";

export function Footer() {
  const [pingStatus, setPingStatus] = useState<{ ok: boolean; latencyMs: number } | null>(null);

  useEffect(() => {
    let mounted = true;
    const fetchPing = async () => {
      try {
        const res = await apiClient.ping();
        if (mounted) setPingStatus(res);
      } catch {
        if (mounted) setPingStatus({ ok: false, latencyMs: 0 });
      }
    };
    fetchPing();
    const interval = setInterval(fetchPing, 30000); // Ping toutes les 30s
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <footer className="bg-base-200/50 border-t border-base-200 mt-auto hidden md:block">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2 text-xl font-black text-primary">
              <div className="w-8 h-8 rounded-lg bg-primary text-primary-content flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span>AXIUMarket</span>
            </Link>
            <p className="text-sm text-base-content/70 leading-relaxed">
              La plateforme de commerce local connectant les acheteurs et les marchands vérifiés.
            </p>

            {/* Indicateur de statut API */}
            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-base-100 border border-base-300 text-xs text-base-content/75">
                <span
                  className={`w-2 h-2 rounded-full ${
                    pingStatus?.ok
                      ? "bg-success animate-pulse shadow-xs shadow-success"
                      : "bg-warning"
                  }`}
                />
                <span className="font-medium">
                  {pingStatus === null
                    ? "Vérification API..."
                    : pingStatus.ok
                    ? `API En ligne (${pingStatus.latencyMs}ms)`
                    : "API Hors-ligne"}
                </span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-base-content/50 mb-3">
              Découvrir
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/produits" className="text-base-content/75 hover:text-primary transition-colors">
                  Tous les produits
                </Link>
              </li>
              <li>
                <Link href="/boutiques" className="text-base-content/75 hover:text-primary transition-colors">
                  Toutes les boutiques
                </Link>
              </li>
              <li>
                <Link href="/recherche" className="text-base-content/75 hover:text-primary transition-colors">
                  Recherche avancée
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-base-content/50 mb-3">
              Marchands & Gestion
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/dashboard" className="text-base-content/75 hover:text-primary transition-colors">
                  Espace Marchand
                </Link>
              </li>
              <li>
                <Link href="/auth/login" className="text-base-content/75 hover:text-primary transition-colors">
                  Connexion Marchand
                </Link>
              </li>
              <li>
                <Link href="/auth/register" className="text-base-content/75 hover:text-primary transition-colors">
                  Créer un compte
                </Link>
              </li>
              <li>
                <Link href="/auth/recover" className="text-base-content/75 hover:text-primary transition-colors">
                  Récupération de compte
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-primary/90 font-semibold hover:text-primary transition-colors flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Portail Admin</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-base-content/50 mb-3">
              Plateforme & Documentation
            </h4>
            <p className="text-xs text-base-content/60 leading-relaxed mb-3">
              Propulsé par une API haute performance. Transactions directes et sécurisées avec les marchands vérifiés via WhatsApp.
            </p>
            <a
              href="/api-proxy/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-primary font-medium hover:underline"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Consulter la documentation API (/docs)</span>
            </a>
          </div>
        </div>

        <div className="border-t border-base-200 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-base-content/60">
          <p>© {new Date().getFullYear()} AXIUMarket. Tous droits réservés.</p>
          <p className="text-xs">Commerce local & digitalisé</p>
        </div>
      </div>
    </footer>
  );
}
