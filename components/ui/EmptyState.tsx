import { type ReactNode } from "react";
import { PackageOpen } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title = "Aucune donnée disponible",
  description = "Il n'y a aucun élément à afficher pour le moment.",
  icon,
  actionLabel,
  actionHref,
  onAction,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl bg-base-200/50 border border-base-200 ${className}`.trim()}
    >
      <div className="w-16 h-16 rounded-full bg-base-100 flex items-center justify-center text-base-content/40 shadow-sm mb-4">
        {icon || <PackageOpen className="w-8 h-8 text-primary/70" />}
      </div>
      <h2 className="text-lg sm:text-xl font-bold text-base-content mb-1.5">{title}</h2>
      <p className="text-sm text-base-content/70 max-w-sm mb-6 leading-relaxed">
        {description}
      </p>

      {actionLabel && actionHref && (
        <Link href={actionHref} className="btn btn-primary btn-sm sm:btn-md rounded-xl">
          {actionLabel}
        </Link>
      )}

      {actionLabel && !actionHref && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="btn btn-primary btn-sm sm:btn-md rounded-xl"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
