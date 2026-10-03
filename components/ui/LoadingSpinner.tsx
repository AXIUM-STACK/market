interface LoadingSpinnerProps {
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

export function LoadingSpinner({
  size = "md",
  className = "",
  label = "Chargement en cours...",
}: LoadingSpinnerProps) {
  const sizeClass = size !== "md" ? `loading-${size}` : "";

  return (
    <div className={`flex flex-col items-center justify-center gap-3 p-6 ${className}`.trim()}>
      <span
        className={`loading loading-spinner text-primary ${sizeClass}`}
        role="status"
        aria-label={label}
      />
      {label && <p className="text-sm text-base-content/70 animate-pulse">{label}</p>}
    </div>
  );
}
