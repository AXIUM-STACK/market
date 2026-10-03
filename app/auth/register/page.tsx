"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ShoppingBag } from "lucide-react";
import { userService } from "@/services/user.service";
import { useAuth } from "@/hooks/useAuth";
import { Input, Button } from "@/components/ui";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !displayName.trim() || !password) {
      setError("Veuillez renseigner tous les champs obligatoires.");
      return;
    }

    if (username.trim().length < 3 || username.trim().length > 50) {
      setError("Le nom d'utilisateur doit comporter entre 3 et 50 caractères.");
      return;
    }

    if (displayName.trim().length < 2 || displayName.trim().length > 100) {
      setError("Le nom complet / commercial doit comporter entre 2 et 100 caractères.");
      return;
    }

    if (password.length < 6) {
      setError("Le mot de passe doit comporter au moins 6 caractères.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setIsLoading(true);

    try {
      await userService.register({
        username: username.trim().toLowerCase(),
        display_name: displayName.trim(),
        password,
      });

      setSuccess(true);

      // Connexion automatique immédiate
      try {
        await login({ username: username.trim().toLowerCase(), password });
        setTimeout(() => {
          router.push("/dashboard");
        }, 800);
      } catch {
        setTimeout(() => {
          router.push("/auth/login");
        }, 1200);
      }
    } catch (err: any) {
      setError(
        err?.message || "Impossible de créer le compte. Le nom d'utilisateur est peut-être déjà utilisé."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
            Créer un compte
          </h1>
          <p className="text-sm text-base-content/70">
            Rejoignez AXIUMarket pour acheter ou vendre localement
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
            <div className="alert alert-success text-xs rounded-xl mb-4 py-2.5 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>Compte créé avec succès ! Connexion en cours...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nom complet ou nom de votre boutique"
              type="text"
              placeholder="Ex: Aaron Tech Store"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              disabled={isLoading || success}
              required
            />

            <Input
              label="Identifiant unique (username)"
              type="text"
              placeholder="Ex: aarontech"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading || success}
              required
            />

            <Input
              label="Mot de passe (min. 6 caractères)"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading || success}
              required
            />

            <Input
              label="Confirmer le mot de passe"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading || success}
              required
            />

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              fullWidth
              className="rounded-xl font-bold mt-2"
            >
              Créer mon compte
            </Button>
          </form>

          <div className="divider my-5 text-xs text-base-content/50">OU</div>

          <p className="text-center text-xs text-base-content/70">
            Vous possédez déjà un compte ?{" "}
            <Link
              href="/auth/login"
              className="text-primary font-bold hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
