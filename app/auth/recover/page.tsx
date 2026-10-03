"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, ArrowLeft, AlertCircle, CheckCircle2, ShieldCheck, Mail, User } from "lucide-react";
import { userService } from "@/services/user.service";
import { Input, Button } from "@/components/ui";

export default function RecoverPage() {
  const [username, setUsername] = useState("");
  const [contact, setContact] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() && !contact.trim()) {
      setError("Veuillez renseigner votre nom d'utilisateur ou votre numéro/contact.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await userService.recoverAccount({
        username: username.trim() || undefined,
        contact: contact.trim() || undefined,
      });
      setSuccess(
        "Votre demande de récupération a été envoyée avec succès. Vérifiez vos instructions ou contactez le support."
      );
    } catch (err: any) {
      setError(
        err?.message || "Impossible de traiter la récupération. Vérifiez vos informations ou réessayez plus tard."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto shadow-inner mb-3">
            <KeyRound className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
            Récupération de compte
          </h1>
          <p className="text-sm text-base-content/70">
            Retrouvez l&apos;accès à votre espace marchand AXIUMarket
          </p>
        </div>

        <div className="card bg-base-100 border border-base-200 p-6 sm:p-8 shadow-sm">
          {error && (
            <div className="alert alert-error text-xs rounded-xl mb-4 py-2.5 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success text-xs rounded-xl mb-4 py-3 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-success" />
              <span className="leading-relaxed">{success}</span>
            </div>
          )}

          {!success ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Nom d'utilisateur"
                type="text"
                placeholder="Ex: aarontech"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                helperText="Votre identifiant principal sur AXIUMarket"
              />

              <Input
                label="Numéro WhatsApp ou Téléphone lié"
                type="tel"
                placeholder="Ex: 0900163658 ou 243900163658"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                disabled={isLoading}
                helperText="Le numéro utilisé lors de votre inscription"
              />

              <Button
                type="submit"
                variant="primary"
                isLoading={isLoading}
                fullWidth
                className="rounded-xl font-bold mt-2"
              >
                Envoyer la demande
              </Button>
            </form>
          ) : (
            <div className="space-y-4 text-center py-2">
              <p className="text-xs text-base-content/70">
                Vous avez terminé ? Vous pouvez retourner à la page de connexion pour vous identifier.
              </p>
              <Link
                href="/auth/login"
                className="btn btn-outline btn-primary btn-sm rounded-xl w-full"
              >
                Retour à la connexion
              </Link>
            </div>
          )}

          <div className="divider my-5 text-xs text-base-content/50">OU</div>

          <p className="text-center text-xs text-base-content/70">
            <Link
              href="/auth/login"
              className="text-primary font-bold hover:underline inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Retour à la page de connexion
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
