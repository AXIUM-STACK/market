"use client";

import React, { useState, useRef, useCallback } from "react";
import { UploadCloud, Image as ImageIcon } from "lucide-react";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_IMAGE_EXTENSIONS,
  MAX_UPLOAD_SIZE_MB,
} from "@/lib/media/uploader";

export interface ImageDropzoneProps {
  onFilesSelected: (files: File[], totalSelectedCount?: number) => void;
  disabled?: boolean;
  multiple?: boolean;
  maxFiles?: number;
  label?: string;
  helperText?: string;
  className?: string;
}

export function ImageDropzone({
  onFilesSelected,
  disabled = false,
  multiple = true,
  maxFiles = 5,
  label = "Glissez vos images ici",
  helperText = `JPG, PNG ou WEBP — max ${MAX_UPLOAD_SIZE_MB} MB`,
  className = "",
}: ImageDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled) setIsDragOver(true);
    },
    [disabled]
  );

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      if (disabled) return;

      const droppedFiles = Array.from(e.dataTransfer.files || []).filter((f) =>
        f.type.startsWith("image/")
      );

      if (droppedFiles.length > 0) {
        const allowedFiles = multiple ? droppedFiles.slice(0, Math.max(0, maxFiles)) : [droppedFiles[0]];
        onFilesSelected(allowedFiles, droppedFiles.length);
      }
    },
    [disabled, multiple, maxFiles, onFilesSelected]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length > 0) {
      const allowedFiles = multiple ? selected.slice(0, Math.max(0, maxFiles)) : [selected[0]];
      onFilesSelected(allowedFiles, selected.length);
    }
    // Réinitialiser la valeur de l'input pour permettre de sélectionner à nouveau le même fichier si besoin
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const openPicker = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.click();
    }
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={openPicker}
      className={`
        relative group cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-200
        p-6 sm:p-8 flex flex-col items-center justify-center text-center select-none
        ${
          disabled
            ? "opacity-50 cursor-not-allowed bg-base-200/30 border-base-300"
            : isDragOver
            ? "border-primary bg-primary/10 shadow-lg scale-[0.99]"
            : "border-base-300 hover:border-primary/60 bg-base-200/40 hover:bg-base-200/70"
        }
        ${className}
      `}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !disabled) {
          e.preventDefault();
          openPicker();
        }
      }}
      aria-label={label}
      aria-disabled={disabled}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_MIME_TYPES.join(",")}
        multiple={multiple}
        disabled={disabled}
        onChange={handleInputChange}
        className="hidden"
      />

      <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
        {isDragOver ? (
          <UploadCloud className="w-7 h-7 animate-bounce text-primary" />
        ) : (
          <ImageIcon className="w-7 h-7 text-primary" />
        )}
      </div>

      <p className="text-sm font-bold text-base-content tracking-tight mb-1">
        {label}
      </p>

      <p className="text-xs text-base-content/60 mb-3">
        ou <span className="text-primary underline font-semibold">cliquez pour parcourir</span> vos fichiers
      </p>

      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-base-100 border border-base-300 text-base-content/60">
        {helperText}
      </span>
    </div>
  );
}
