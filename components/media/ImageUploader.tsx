"use client";

import React, { useState } from "react";
import { ImageDropzone } from "./ImageDropzone";
import { ImageUploadProgress } from "./ImageUploadProgress";
import { ImagePreview, type ImagePreviewItem } from "./ImagePreview";
import {
  validateImageFile,
  getHumanUploadErrorMessage,
  MAX_UPLOAD_SIZE_MB,
} from "@/lib/media/uploader";
import type { UploadStatus, UploadedMedia } from "@/types/api.types";

export interface ImageUploaderProps {
  onUpload: (file: File, onProgress: (pct: number) => void) => Promise<UploadedMedia>;
  onDelete?: (item: ImagePreviewItem, index: number) => Promise<void> | void;
  maxFiles?: number;
  existingImages?: ImagePreviewItem[];
  onChange?: (images: ImagePreviewItem[]) => void;
  label?: string;
  helperText?: string;
  disabled?: boolean;
}

export function ImageUploader({
  onUpload,
  onDelete,
  maxFiles = 5,
  existingImages = [],
  onChange,
  label = "Glissez vos images ici",
  helperText = `JPG, PNG ou WEBP — max ${MAX_UPLOAD_SIZE_MB} MB`,
  disabled = false,
}: ImageUploaderProps) {
  const [items, setItems] = useState<ImagePreviewItem[]>(existingImages);
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [currentFileName, setCurrentFileName] = useState<string | undefined>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    if (disabled || files.length === 0) return;

    const availableSlots = maxFiles - items.length;
    if (availableSlots <= 0) {
      setErrorMessage(`Vous avez atteint la limite de ${maxFiles} images.`);
      return;
    }

    const filesToUpload = files.slice(0, availableSlots);
    setErrorMessage(null);

    for (const file of filesToUpload) {
      // 1. Validation préalable
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setErrorMessage(validation.error || "Fichier invalide.");
        continue;
      }

      setCurrentFileName(file.name);
      setStatus("uploading");
      setProgress(0);

      try {
        const uploaded = await onUpload(file, (pct) => setProgress(pct));
        setStatus("completed");

        const newItem: ImagePreviewItem = {
          id: uploaded.fileId,
          url: uploaded.url,
          fileName: uploaded.fileName || file.name,
          isMain: items.length === 0,
        };

        const updated = [...items, newItem];
        setItems(updated);
        onChange?.(updated);
      } catch (err) {
        setStatus("error");
        setErrorMessage(getHumanUploadErrorMessage(err));
      }
    }
  };

  const handleDelete = async (index: number) => {
    const itemToDelete = items[index];
    if (onDelete) {
      await onDelete(itemToDelete, index);
    }
    const updated = items.filter((_, i) => i !== index);
    // Assurer que le premier élément reste principal
    if (updated.length > 0 && !updated.some((i) => i.isMain)) {
      updated[0].isMain = true;
    }
    setItems(updated);
    onChange?.(updated);
  };

  const handleSetMain = (index: number) => {
    const updated = [...items];
    const target = updated.splice(index, 1)[0];
    updated.unshift(target);
    const reordered = updated.map((it, idx) => ({ ...it, isMain: idx === 0 }));
    setItems(reordered);
    onChange?.(reordered);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...items];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    const reordered = updated.map((it, idx) => ({ ...it, isMain: idx === 0 }));
    setItems(reordered);
    onChange?.(reordered);
  };

  const handleMoveDown = (index: number) => {
    if (index >= items.length - 1) return;
    const updated = [...items];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    const reordered = updated.map((it, idx) => ({ ...it, isMain: idx === 0 }));
    setItems(reordered);
    onChange?.(reordered);
  };

  return (
    <div className="space-y-4">
      {/* Zone de drop/sélection tant que la limite n'est pas atteinte */}
      {items.length < maxFiles && (
        <ImageDropzone
          onFilesSelected={handleFilesSelected}
          disabled={disabled || status === "uploading" || status === "saving"}
          multiple={maxFiles > 1}
          maxFiles={maxFiles - items.length}
          label={label}
          helperText={helperText}
        />
      )}

      {/* Barre de statut / progression */}
      <ImageUploadProgress
        progress={progress}
        status={status}
        errorMessage={errorMessage}
        fileName={currentFileName}
      />

      {/* Grille des prévisualisations */}
      {items.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-base-content/60">
            <span>
              Images ajoutées ({items.length}/{maxFiles})
            </span>
            <span className="text-[11px]">
              La 1ère image est l&apos;image principale
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {items.map((item, idx) => (
              <ImagePreview
                key={item.id || item.url || idx}
                item={item}
                index={idx}
                total={items.length}
                onSetMain={handleSetMain}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
