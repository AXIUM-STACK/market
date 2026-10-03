"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Store, Camera, Trash2, Loader2, AlertCircle } from "lucide-react";
import { useUploadShopImage } from "@/hooks/useUploadShopImage";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  validateImageFile,
  getHumanUploadErrorMessage,
  MAX_UPLOAD_SIZE_MB,
} from "@/lib/media/uploader";

export interface ShopLogoUploaderProps {
  shopId?: string;
  currentLogoUrl?: string | null;
  onLogoUploaded?: (url: string) => void;
  onFileChange?: (file: File | null) => void;
  disabled?: boolean;
}

export function ShopLogoUploader({
  shopId,
  currentLogoUrl,
  onLogoUploaded,
  onFileChange,
  disabled = false,
}: ShopLogoUploaderProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentLogoUrl || null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPreviewUrl(currentLogoUrl || null);
  }, [currentLogoUrl]);

  const { uploadImage, isUploading, progress, status, uploadError } =
    useUploadShopImage(shopId);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || disabled) return;

    setError(null);
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error || "Fichier invalide.");
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
    onFileChange?.(file);

    // Si la boutique existe déjà, upload direct et association immédiate
    if (shopId) {
      try {
        const result = await uploadImage({ file, role: "logo" });
        setPreviewUrl(result.url);
        onLogoUploaded?.(result.url);
      } catch (err) {
        setError(getHumanUploadErrorMessage(err));
      }
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    onFileChange?.(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-base-content/80 flex items-center gap-1.5">
          <Store className="w-3.5 h-3.5 text-primary" />
          Logo officiel de la boutique
        </label>
        <span className="text-[11px] text-base-content/50">
          Carré 1:1 · max {MAX_UPLOAD_SIZE_MB} MB
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div
          onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
          className={`
            relative w-20 h-20 rounded-2xl border-2 border-dashed overflow-hidden flex items-center justify-center cursor-pointer transition-all
            ${
              previewUrl
                ? "border-primary/40 bg-base-100 shadow-sm"
                : "border-base-300 hover:border-primary/60 bg-base-200/50 hover:bg-base-200"
            }
            ${disabled || isUploading ? "opacity-60 cursor-not-allowed" : ""}
          `}
        >
          {previewUrl ? (
            previewUrl.startsWith("blob:") ? (
              <img src={previewUrl} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <Image
                src={previewUrl}
                alt="Logo boutique"
                fill
                sizes="80px"
                className="object-cover"
              />
            )
          ) : (
            <Store className="w-8 h-8 text-base-content/30" />
          )}

          {isUploading && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white">
              <Loader2 className="w-5 h-5 animate-spin mb-1 text-primary" />
              <span className="text-[10px] font-bold">{progress}%</span>
            </div>
          )}

          {!isUploading && (
            <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white">
              <Camera className="w-5 h-5" />
            </div>
          )}
        </div>

        <div className="space-y-1.5 flex-1 min-w-0">
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_IMAGE_MIME_TYPES.join(",")}
            className="hidden"
            onChange={handleFileSelect}
            disabled={disabled || isUploading}
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || isUploading}
              className="btn btn-outline btn-xs rounded-lg gap-1.5"
            >
              <Camera className="w-3 h-3" />
              <span>{previewUrl ? "Changer le logo" : "Choisir un logo"}</span>
            </button>

            {previewUrl && !isUploading && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled}
                className="btn btn-ghost btn-xs text-error rounded-lg"
                title="Supprimer le logo"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>

          <p className="text-[11px] text-base-content/55">
            Idéal pour identifier votre vitrine dans les résultats de recherche.
          </p>
        </div>
      </div>

      {(error || uploadError) && (
        <div className="alert alert-error text-xs rounded-xl py-2 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error || uploadError}</span>
        </div>
      )}
    </div>
  );
}
