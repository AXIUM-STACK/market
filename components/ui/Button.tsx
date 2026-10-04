/**
 * components/ui/Button.tsx
 *
 * Composant Button de base utilisant DaisyUI.
 * Composant minimal de fondation — à enrichir dans les étapes suivantes.
 */

"use client";

import { type ButtonHTMLAttributes, type ReactNode } from "react";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "neutral"
  | "ghost"
  | "link"
  | "error"
  | "success"
  | "warning"
  | "info";

type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  children,
  fullWidth = false,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const sizeClass = size !== "md" ? `btn-${size}` : "";
  const widthClass = fullWidth ? "w-full" : "";

  const isDisabled = Boolean(disabled || isLoading);

  return (
    <button
      className={`btn btn-${variant} ${sizeClass} ${widthClass} ${className}`.trim()}
      disabled={isDisabled}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
      {children}
    </button>
  );
}
