"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { userService } from "@/services/user.service";
import { Input, Button } from "@/components/ui";

const COUNTRY_CODES = [
  { code: "+243", label: "+243 (RDC)" },
  { code: "+242", label: "+242 (Congo)" },
  { code: "+250", label: "+250 (Rwanda)" },
  { code: "+257", label: "+257 (Burundi)" },
  { code: "+256", label: "+256 (Ouganda)" },
  { code: "+255", label: "+255 (Tanzanie)" },
  { code: "+254", label: "+254 (Kenya)" },
  { code: "+236", label: "+236 (RCA)" },
  { code: "+260", label: "+260 (Zambie)" },
  { code: "+244", label: "+244 (Angola)" },
];

export default function RecoverPage() {
  const [username, setUsername] = useState("");
  const [countryCode, setCountryCode] = useState("+243");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submittedPhone, setSubmittedPhone] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Nettoyage du numéro : supprimer les espaces, tirets et le 0 initial si présent (ex: 0900163658 -> 900163658)
    const cleanedDigits = phoneNumber.replace(/\D/g, "").replace(/^0+/, "");
    const formattedPhone = cleanedDigits ? `${countryCode}${cleanedDigits}` : "";

    if (!username.trim() && !cleanedDigits) {
      setError("Veuillez renseigner votre nom d'utilisateur ou votre numéro de téléphone.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setSuccess(null);
    setSubmittedPhone(formattedPhone);

    try {
      await userService.recoverAccount({
        username: username.trim() || undefined,
        contact: formattedPhone || undefined,
      });
      setSuccess("Votre demande de récupération a été prise en compte avec succès.");
    } catch (err: any) {
      setError(
        err?.message || "Impossible de traiter la demande. Vérifiez vos informations ou réessayez plus tard."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const whatsappMessage = `Bonjour AXIUMarket, j'ai oublié mon mot de passe pour mon compte "${username.trim() || 'marchand'}"${
    submittedPhone ? ` (Tél: ${submittedPhone})` : ""
  }. Merci de m'assister pour le réinitialiser.`;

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

              <div className="form-control w-full">
                <label className="label py-1.5" htmlFor="recover-phone">
                  <span className="label-text font-medium text-sm text-base-content/80">
                    Numéro WhatsApp ou Téléphone lié
                  </span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2 w-full">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    disabled={isLoading}
                    className="select select-bordered w-full sm:w-36 text-sm font-semibold focus:select-primary px-2.5"
                    aria-label="Indicatif pays"
                  >
                    {COUNTRY_CODES.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.label}
                      </option>
                    ))}
                  </select>

                  <input
                    id="recover-phone"
                    type="tel"
                    inputMode="numeric"
                    placeholder="Ex: 900163658 ou 0900163658"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    disabled={isLoading}
                    className="input input-bordered w-full flex-1 text-base focus:input-primary min-w-0"
                  />
                </div>
                <div className="py-1 px-0.5">
                  <span className="text-base-content/60 text-xs block whitespace-normal break-words leading-tight">
                    Format accepté : avec ou sans 0 initial (ex: 900163658 ou 0900163658)
                  </span>
                </div>
              </div>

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
            <div className="space-y-4 py-2">
              <div className="alert alert-success text-xs rounded-xl py-3 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5 text-success" />
                <div className="space-y-1">
                  <p className="font-bold text-sm">Demande enregistrée !</p>
                  <p className="leading-relaxed">
                    Votre demande pour le compte <strong>{username || "marchand"}</strong>
                    {submittedPhone && ` (${submittedPhone})`} a bien été prise en compte.
                  </p>
                </div>
              </div>

              <p className="text-xs text-base-content/70 text-center">
                Pour finaliser rapidement la réinitialisation de votre mot de passe, contactez l&apos;assistance AXIUMarket sur WhatsApp :
              </p>

              <a
                href={`https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary rounded-xl w-full flex items-center justify-center gap-2 font-bold"
              >
                <FaWhatsapp className="w-5 h-5" />
                <span>Finaliser sur WhatsApp</span>
              </a>

              <Link
                href="/auth/login"
                className="btn btn-outline btn-sm rounded-xl w-full mt-2"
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
