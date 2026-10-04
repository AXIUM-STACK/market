"use client";

import { FaWhatsapp } from "react-icons/fa6";
import { resolveWhatsAppUrl } from "@/utils/whatsapp";

interface WhatsAppButtonProps {
  directUrl?: string | null;
  contact?: string | null;
  message?: string;
  label?: string;
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "soft" | "solid" | "subtle";
  fullWidth?: boolean;
  className?: string;
}

export function WhatsAppButton({
  directUrl,
  contact,
  message,
  label = "Commander sur WhatsApp",
  size = "md",
  variant = "soft",
  fullWidth = false,
  className = "",
}: WhatsAppButtonProps) {
  const link = resolveWhatsAppUrl(directUrl, contact, message);

  // Tailles
  const sizeClasses = {
    xs: "btn-xs h-7 min-h-7 px-2.5 text-xs gap-1.5",
    sm: "btn-sm h-8 min-h-8 px-3 text-xs gap-1.5",
    md: "btn-md h-10 min-h-10 px-4 text-sm gap-2",
    lg: "btn-lg h-12 min-h-12 px-6 text-base gap-2.5",
  }[size];

  // Tailles de l'icône WhatsApp
  const iconSizes = {
    xs: "w-3.5 h-3.5",
    sm: "w-4 h-4",
    md: "w-4 h-4 sm:w-5 sm:h-5",
    lg: "w-5 h-5",
  }[size];

  // Variantes stylisées
  const variantClasses = {
    soft: "bg-emerald-500/10 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white dark:hover:text-white border border-emerald-500/25 hover:border-emerald-600 shadow-2xs hover:shadow-md hover:shadow-emerald-600/20",
    solid:
      "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border border-emerald-400/25 shadow-xs hover:shadow-md hover:shadow-emerald-600/25",
    subtle:
      "bg-transparent hover:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-transparent hover:border-emerald-500/20",
  }[variant];

  const widthClass = fullWidth ? "w-full" : "";

  if (!link) {
    return (
      <button
        type="button"
        disabled
        className={`btn btn-disabled rounded-xl bg-base-200/60 text-base-content/40 border border-base-300/40 cursor-not-allowed ${sizeClasses} ${widthClass} ${className}`.trim()}
        title="Contact WhatsApp indisponible"
      >
        <FaWhatsapp className={`${iconSizes} opacity-40 flex-shrink-0`} />
        <span className="opacity-60 font-medium">{label}</span>
      </button>
    );
  }

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn rounded-xl font-semibold transition-all duration-200 active:scale-[0.98] ${sizeClasses} ${variantClasses} ${widthClass} ${className}`.trim()}
      aria-label={`${label} via WhatsApp`}
    >
      <FaWhatsapp className={`${iconSizes} flex-shrink-0 transition-transform group-hover:scale-105`} />
      <span className="truncate">{label}</span>
    </a>
  );
}

export default WhatsAppButton;
