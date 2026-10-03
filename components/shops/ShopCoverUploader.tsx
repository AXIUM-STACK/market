"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { UploadCloud, Camera, Trash2, Loader2, AlertCircle } from "lucide-react";
import { useUploadShopImage } from "@/hooks/useUploadShopImage";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  validateImageFile,
  getHumanUploadErrorMessage,
  MAX_UPLOAD_SIZE_MB,
} from "@/lib/media/uploader";

export interface ShopCoverUploaderProps {
  shopId?: string;
  currentCoverUrl?: string | null;
  onCoverUploaded?: (url: string) => void;
  onFileChange?: (file: File | null) => void;
  disabled?: boolean;
}

export function ShopCoverUploader({
  shopId,
  currentCoverUrl,
  onCoverUploaded,
  onFileChange,
  disabled = false,
}: ShopCoverUploaderProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentCoverUrl || null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPreviewUrl(currentCoverUrl || null);
  }, [currentCoverUrl]);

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
        const result = await uploadImage({ file, role: "cover" });
        setPreviewUrl(result.url);
        onCoverUploaded?.(result.url);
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
          <UploadCloud className="w-3.5 h-3.5 text-primary" />
          Bannière de couverture
        </label>
        <span className="text-[11px] text-base-content/50">
          Format paysage · max {MAX_UPLOAD_SIZE_MB} MB
        </span>
      </div>

      <div
        onClick={() => !disabled && !isUploading && fileInputRef.current?.click()}
        className={`
          relative w-full h-36 sm:h-44 rounded-2xl border-2 border-dashed overflow-hidden flex flex-col items-center justify-center cursor-pointer transition-all
          ${
            previewUrl
              ? "border-primary/40 bg-base-100 shadow-sm"
              : "border-base-300 hover:border-primary/60 bg-base-200/50 hover:bg-base-200"
          }
          ${disabled || isUploading ? "opacity-60 cursor-not-allowed" : ""}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_IMAGE_MIME_TYPES.join(",")}
          className="hidden"
          onChange={handleFileSelect}
          disabled={disabled || isUploading}
        />

        {previewUrl ? (
          <>
            {previewUrl.startsWith("blob:") ? (
              <img
                src={previewUrl}
                alt="Couverture"
                className="w-full h-full object-cover"
              />
            ) : (
              <Image
                src={previewUrl}
                alt="Bannière boutique"
                fill
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-cover"
              />
            )}

            <div className="absolute top-2 right-2 flex items-center gap-1 z-10">
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled || isUploading}
                className="btn btn-circle btn-xs bg-black/70 text-white hover:bg-error border-none shadow-md"
                title="Supprimer la bannière"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-4 space-y-1">
            <Camera className="w-8 h-8 text-base-content/30 mb-1" />
            <span className="text-xs font-bold text-base-content/80">
              Cliquez pour choisir une photo de couverture
            </span>
            <span className="text-[11px] text-base-content/50">
              Mettez en valeur votre devanture, vos rayons ou votre atelier
            </span>
          </div>
        )}

        {isUploading && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white z-20">
            <Loader2 className="w-6 h-6 animate-spin mb-1 text-primary" />
            <span className="text-xs font-bold">Téléversement {progress}%</span>
          </div>
        )}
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
