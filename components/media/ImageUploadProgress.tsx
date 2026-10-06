"use client";

import React from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import type { UploadStatus } from "@/types/api.types";

export interface ImageUploadProgressProps {
  progress: number;
  status: UploadStatus;
  errorMessage?: string | null;
  fileName?: string;
  className?: string;
}

export function ImageUploadProgress({
  progress,
  status,
  errorMessage,
  fileName,
  className = "",
}: ImageUploadProgressProps) {
  if (status === "idle") return null;

  const getStatusLabel = () => {
    switch (status) {
      case "validating":
        return "Vérification du format...";
      case "uploading":
        return `Téléversement en cours (${progress}%)...`;
      case "uploaded":
        return "Image téléversée, association...";
      case "saving":
        return "Enregistrement sur AXIUMarket...";
      case "completed":
        return "Téléversement terminé avec succès !";
      case "error":
        return errorMessage || "Échec du téléversement.";
      case "cancelled":
        return "Téléversement annulé.";
      default:
        return "";
    }
  };

  const isWorking =
    status === "validating" ||
    status === "uploading" ||
    status === "uploaded" ||
    status === "saving";

  return (
    <div
      className={`p-3.5 rounded-2xl border text-xs space-y-2 transition-all duration-200 ${
        status === "error"
          ? "bg-error/10 border-error/30 text-error"
          : status === "completed"
          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400"
          : "bg-base-200/50 border-base-300 text-base-content/80"
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {isWorking && <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0 text-primary" />}
          {status === "completed" && (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          )}
          {status === "error" && (
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-error" />
          )}
          <span className="font-semibold truncate">{getStatusLabel()}</span>
        </div>

        {fileName && (
          <span className="text-[11px] opacity-70 truncate max-w-[180px] sm:max-w-xs font-mono">
            {fileName}
          </span>
        )}
      </div>

      {isWorking && (
        <div className="space-y-1.5 pt-0.5">
          <div className="w-full bg-base-300 rounded-full h-2 overflow-hidden shadow-inner">
            <div
              className="bg-primary h-full transition-all duration-150 ease-out rounded-full"
              style={{ width: `${Math.min(100, Math.max(0, status === "saving" ? 95 : progress))}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[11px] text-base-content/60 font-semibold px-0.5">
            <span>Progression du téléversement</span>
            <span className="text-primary font-bold tabular-nums">
              {status === "saving" ? "95%" : `${progress}%`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
