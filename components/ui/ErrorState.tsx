import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Une erreur est survenue",
  message = "Impossible de récupérer les données du serveur. Veuillez vérifier votre connexion et réessayer.",
  onRetry,
  className = "",
}: ErrorStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl bg-error/5 border border-error/20 ${className}`.trim()}
      role="alert"
    >
      <div className="w-14 h-14 rounded-full bg-error/10 flex items-center justify-center text-error mb-4">
        <AlertCircle className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-base-content mb-1">{title}</h3>
      <p className="text-sm text-base-content/70 max-w-sm mb-6 leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn btn-outline btn-error btn-sm rounded-xl gap-2 font-medium"
        >
          <RefreshCw className="w-4 h-4" />
          Réessayer
        </button>
      )}
    </div>
  );
}
