"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, User, AlertCircle, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { userStorage } from "@/services/api";
import { Input, Button } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await login({ username, password });
      setSuccess(true);
      const user = userStorage.get();
      const roleUpper = (user?.role || "").toUpperCase();
      if (roleUpper === "SUPER_ADMIN" || roleUpper === "ADMIN" || Boolean((user as any)?.is_superuser)) {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (err: any) {
      setError(
        err?.message || "Identifiants incorrects ou problème de connexion au serveur."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-base-content tracking-tight">
            Connexion
          </h1>
          <p className="text-sm text-base-content/70">
            Accédez à votre espace marchand AXIUMarket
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
              <span>Connexion réussie ! Redirection en cours...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nom d'utilisateur"
              type="text"
              placeholder="Ex: aarontech"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading || success}
              required
            />

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-base-content/80">Mot de passe</label>
                <Link
                  href="/auth/recover"
                  className="text-xs text-primary font-medium hover:underline"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading || success}
                required
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              fullWidth
              className="rounded-xl font-bold mt-2"
            >
              Se connecter
            </Button>
          </form>

          <div className="divider my-5 text-xs text-base-content/50">OU</div>

          <p className="text-center text-xs text-base-content/70">
            Vous n&apos;avez pas encore de compte ?{" "}
            <Link
              href="/auth/register"
              className="text-primary font-bold hover:underline"
            >
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
