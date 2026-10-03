"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { User, Camera, Trash2, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { useUploadAvatar } from "@/hooks/useUploadAvatar";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  validateImageFile,
  getHumanUploadErrorMessage,
  MAX_UPLOAD_SIZE_MB,
} from "@/lib/media/uploader";

export interface AvatarUploaderProps {
  currentAvatarUrl?: string | null;
  onAvatarUpdated?: (url: string) => void;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
}

export function AvatarUploader({
  currentAvatarUrl,
  onAvatarUpdated,
  size = "md",
  disabled = false,
}: AvatarUploaderProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentAvatarUrl || null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { uploadAvatar, isUploading, progress, uploadError } = useUploadAvatar();

  const sizeClasses = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32",
  }[size];

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || disabled) return;

    setError(null);
    setSuccess(false);

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error || "Fichier invalide.");
      return;
    }

    // Aperçu immédiat local
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);

    try {
      const result = await uploadAvatar(file);
      setPreviewUrl(result.avatar_url);
      setSuccess(true);
      onAvatarUpdated?.(result.avatar_url);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(getHumanUploadErrorMessage(err));
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative group">
        <div
          onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
          className={`
            relative ${sizeClasses} rounded-full overflow-hidden border-2 border-primary/20 bg-base-200 shadow-md flex items-center justify-center cursor-pointer transition-all
            ${disabled || isUploading ? "opacity-70 cursor-not-allowed" : "hover:border-primary hover:scale-[1.02]"}
          `}
        >
          {previewUrl ? (
            previewUrl.startsWith("blob:") ? (
              <img
                src={previewUrl}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                src={previewUrl}
                alt="Avatar utilisateur"
                fill
                sizes="128px"
                className="object-cover"
              />
            )
          ) : (
            <User className="w-1/2 h-1/2 text-base-content/40" />
          )}

          {isUploading && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white">
              <Loader2 className="w-6 h-6 animate-spin mb-1 text-primary" />
              <span className="text-[10px] font-bold">{progress}%</span>
            </div>
          )}

          {!isUploading && !disabled && (
            <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
              <Camera className="w-6 h-6" />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
          disabled={disabled || isUploading}
          className="absolute bottom-0 right-0 btn btn-circle btn-xs btn-primary shadow-md border-2 border-base-100"
          title="Modifier la photo"
        >
          <Camera className="w-3 h-3" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_IMAGE_MIME_TYPES.join(",")}
          className="hidden"
          onChange={handleFileSelect}
          disabled={disabled || isUploading}
        />
      </div>

      <div className="text-center space-y-1">
        <p className="text-xs font-semibold text-base-content/80">
          Photo de profil
        </p>
        <p className="text-[11px] text-base-content/50">
          JPG, PNG ou WEBP · max {MAX_UPLOAD_SIZE_MB} MB
        </p>

        {success && (
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
            <CheckCircle2 className="w-3 h-3" /> Photo mise à jour !
          </span>
        )}

        {(error || uploadError) && (
          <div className="text-[11px] text-error flex items-center justify-center gap-1">
            <AlertCircle className="w-3 h-3 flex-shrink-0" />
            <span>{error || uploadError}</span>
          </div>
        )}
      </div>
    </div>
  );
}
