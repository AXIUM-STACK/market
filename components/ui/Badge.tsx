import { type ReactNode } from "react";

type BadgeVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "neutral"
  | "ghost"
  | "info"
  | "success"
  | "warning"
  | "error";

type BadgeSize = "xs" | "sm" | "md" | "lg";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  outline?: boolean;
  className?: string;
}

export function Badge({
  children,
  variant = "neutral",
  size = "md",
  outline = false,
  className = "",
}: BadgeProps) {
  const variantClass = `badge-${variant}`;
  const sizeClass = size !== "md" ? `badge-${size}` : "";
  const outlineClass = outline ? "badge-outline" : "";

  return (
    <span
      className={`badge ${variantClass} ${sizeClass} ${outlineClass} font-medium ${className}`.trim()}
    >
      {children}
    </span>
  );
}
