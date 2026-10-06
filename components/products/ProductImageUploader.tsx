"use client";

import React, { useState, useEffect } from "react";
import { ImageDropzone } from "@/components/media/ImageDropzone";
import { ImageUploadProgress } from "@/components/media/ImageUploadProgress";
import { ImagePreview, type ImagePreviewItem } from "@/components/media/ImagePreview";
import { useUploadProductImage } from "@/hooks/useUploadProductImage";
import {
  MAX_PRODUCT_IMAGES,
  validateImageFile,
  validateProductImageSlots,
  getHumanUploadErrorMessage,
} from "@/lib/media/uploader";
import type { ProductImage, UploadStatus } from "@/types/api.types";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

const EMPTY_IMAGES: ProductImage[] = [];

export interface ProductImageUploaderProps {
  productId?: string;
  images?: ProductImage[];
  onImagesChange?: (images: ProductImage[]) => void;
  // Callback si utilisé en mode pré-création (fichiers locaux en attente)
  onPendingFilesChange?: (files: File[]) => void;
  disabled?: boolean;
}

export function ProductImageUploader({
  productId,
  images,
  onImagesChange,
  onPendingFilesChange,
  disabled = false,
}: ProductImageUploaderProps) {
  // Liste des images enregistrées sur le serveur
  const [serverImages, setServerImages] = useState<ProductImage[]>(() => images || EMPTY_IMAGES);

  // Fichiers locaux en attente (si productId n'existe pas encore)
  const [pendingFiles, setPendingFiles] = useState<Array<{ file: File; previewUrl: string }>>([]);

  const [currentStatus, setCurrentStatus] = useState<UploadStatus>("idle");
  const [currentProgress, setCurrentProgress] = useState<number>(0);
  const [currentFileName, setCurrentFileName] = useState<string | undefined>();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [generalNotice, setGeneralNotice] = useState<string | null>(null);

  const { uploadImage, deleteImage, isUploading, isDeleting } = useUploadProductImage(productId);

  // Synchronisation sécurisée : ne déclenche un setState que si images est défini et a réellement changé
  useEffect(() => {
    if (!images) return;
    setServerImages((prev) => {
      if (
        prev.length === images.length &&
        prev.every((img, idx) => img.id === images[idx]?.id && img.url === images[idx]?.url)
      ) {
        return prev;
      }
      return images;
    });
  }, [images]);

  const totalImagesCount = serverImages.length + pendingFiles.length;
  const isMaxReached = totalImagesCount >= MAX_PRODUCT_IMAGES;

  /**
   * Sélection et traitement des fichiers
   */
  const handleFilesSelected = async (files: File[], totalSelectedCount?: number) => {
    if (disabled || files.length === 0) return;
    setGeneralError(null);
    setGeneralNotice(null);

    const remainingSlots = Math.max(0, MAX_PRODUCT_IMAGES - totalImagesCount);
    if (remainingSlots <= 0) {
      setGeneralError(`Vous avez déjà atteint la limite maximale de ${MAX_PRODUCT_IMAGES} images pour cet article.`);
      return;
    }

    // Détection d'une sélection excédant la limite autorisée
    const totalSelected = totalSelectedCount ?? files.length;
    if (totalSelected > remainingSlots) {
      const surplus = totalSelected - remainingSlots;
      setGeneralNotice(
        `Vous avez sélectionné ${totalSelected} images. Seules les ${remainingSlots} premières ont été retenues (limite de ${MAX_PRODUCT_IMAGES} images max par article). Les ${surplus} image(s) excédentaire(s) ne seront pas téléversées sur ImageKit.`
      );
    }

    // On ne traite STRICTEMENT que les images autorisées dans la limite disponible
    const filesToProcess = files.slice(0, remainingSlots);
    if (filesToProcess.length === 0) return;

    // Si productId est disponible : upload direct immédiat vers ImageKit puis association FastAPI
    if (productId) {
      let currentImages = [...serverImages];
      for (let i = 0; i < filesToProcess.length; i++) {
        if (currentImages.length >= MAX_PRODUCT_IMAGES) break;

        const file = filesToProcess[i];

        // Validation client UX (format + taille <= 5 MB)
        const validation = validateImageFile(file);
        if (!validation.valid) {
          setGeneralError(validation.error || "Fichier invalide.");
          continue;
        }

        setCurrentFileName(`Photo ${i + 1}/${filesToProcess.length} : ${file.name}`);
        setCurrentStatus("uploading");
        setCurrentProgress(0);

        try {
          const sortOrder = currentImages.length;
          const attached = await uploadImage({
            file,
            sortOrder,
            onProgress: (pct) => {
              setCurrentProgress(pct);
            },
            onStatusChange: (st) => {
              setCurrentStatus(st);
            },
          });

          currentImages = [...currentImages, attached];
          setServerImages(currentImages);
          onImagesChange?.(currentImages);
          setCurrentStatus("completed");
          setCurrentProgress(100);
        } catch (err) {
          setCurrentStatus("error");
          setGeneralError(getHumanUploadErrorMessage(err));
          break;
        }
      }

      // Masquer la barre de progression après 2.5 secondes si tous les envois ont réussi
      setTimeout(() => {
        setCurrentStatus((prev) => (prev === "completed" ? "idle" : prev));
        setCurrentProgress(0);
      }, 2500);
    } else {
      // Mode staging local (avant que le produit ne soit créé)
      const validPending: Array<{ file: File; previewUrl: string }> = [];
      const slotsForPending = Math.max(0, MAX_PRODUCT_IMAGES - pendingFiles.length);
      const filesToStage = filesToProcess.slice(0, slotsForPending);

      for (const file of filesToStage) {
        const validation = validateImageFile(file);
        if (!validation.valid) {
          setGeneralError(validation.error || "Fichier invalide.");
          continue;
        }
        validPending.push({
          file,
          previewUrl: URL.createObjectURL(file),
        });
      }

      const updatedPending = [...pendingFiles, ...validPending].slice(0, MAX_PRODUCT_IMAGES);
      setPendingFiles(updatedPending);
      onPendingFilesChange?.(updatedPending.map((p) => p.file));
    }
  };

  /**
   * Suppression d'une image
   */
  const handleDelete = async (index: number, id?: string) => {
    setGeneralError(null);
    setGeneralNotice(null);

    if (productId && id) {
      try {
        await deleteImage(id);
        const updated = serverImages.filter((img) => img.id !== id);
        setServerImages(updated);
        onImagesChange?.(updated);
      } catch (err) {
        setGeneralError(getHumanUploadErrorMessage(err));
      }
    } else {
      // Suppression locale du staging
      const itemToDelete = pendingFiles[index];
      if (itemToDelete) {
        URL.revokeObjectURL(itemToDelete.previewUrl);
      }
      const updated = pendingFiles.filter((_, i) => i !== index);
      setPendingFiles(updated);
      onPendingFilesChange?.(updated.map((p) => p.file));
    }
  };

  /**
   * Réorganisation : Définir comme principale (sort_order = 0)
   */
  const handleSetMain = (index: number) => {
    if (productId) {
      const updated = [...serverImages];
      const target = updated.splice(index, 1)[0];
      updated.unshift(target);
      const reordered = updated.map((img, idx) => ({ ...img, sort_order: idx }));
      setServerImages(reordered);
      onImagesChange?.(reordered);
    } else {
      const updated = [...pendingFiles];
      const target = updated.splice(index, 1)[0];
      updated.unshift(target);
      setPendingFiles(updated);
      onPendingFilesChange?.(updated.map((p) => p.file));
    }
  };

  /**
   * Déplacement vers la gauche
   */
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    if (productId) {
      const updated = [...serverImages];
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
      const reordered = updated.map((img, idx) => ({ ...img, sort_order: idx }));
      setServerImages(reordered);
      onImagesChange?.(reordered);
    } else {
      const updated = [...pendingFiles];
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
      setPendingFiles(updated);
      onPendingFilesChange?.(updated.map((p) => p.file));
    }
  };

  /**
   * Déplacement vers la droite
   */
  const handleMoveDown = (index: number) => {
    if (productId) {
      if (index >= serverImages.length - 1) return;
      const updated = [...serverImages];
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
      const reordered = updated.map((img, idx) => ({ ...img, sort_order: idx }));
      setServerImages(reordered);
      onImagesChange?.(reordered);
    } else {
      if (index >= pendingFiles.length - 1) return;
      const updated = [...pendingFiles];
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
      setPendingFiles(updated);
      onPendingFilesChange?.(updated.map((p) => p.file));
    }
  };

  // Liste unifiée pour l'affichage des prévisualisations
  const displayItems: ImagePreviewItem[] = productId
    ? serverImages.map((img, idx) => ({
        id: img.id,
        url: img.url,
        fileName: img.file_name || undefined,
        isMain: (img.sort_order ?? idx) === 0,
        sortOrder: img.sort_order ?? idx,
      }))
    : pendingFiles.map((p, idx) => ({
        url: p.previewUrl,
        fileName: p.file.name,
        isMain: idx === 0,
        sortOrder: idx,
      }));

  return (
    <div className="space-y-4">
      {/* En-tête avec compteur d'images (Section 8) */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-base-content/70">
            Photos de l&apos;article
          </span>
          <span
            className={`badge badge-sm font-bold text-xs ${
              isMaxReached ? "badge-warning" : "badge-neutral"
            }`}
          >
            {totalImagesCount} / {MAX_PRODUCT_IMAGES} images
          </span>
        </div>

        <span className="text-[11px] text-base-content/50 hidden sm:inline">
          JPG, PNG, WEBP · Max 5 MB
        </span>
      </div>

      {/* Message d'information si limite de 5 images atteinte */}
      {isMaxReached ? (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2.5">
          <Info className="w-4 h-4 flex-shrink-0 text-amber-600" />
          <span>Vous avez atteint la limite de 5 images pour cet article.</span>
        </div>
      ) : (
        <ImageDropzone
          onFilesSelected={handleFilesSelected}
          disabled={disabled || isUploading || isDeleting}
          multiple={true}
          maxFiles={MAX_PRODUCT_IMAGES - totalImagesCount}
          label="Glissez les photos de l'article ici"
          helperText={`JPG, PNG ou WEBP — max 5 MB (${MAX_PRODUCT_IMAGES - totalImagesCount} restante(s))`}
        />
      )}

      {/* Progression du téléversement direct */}
      <ImageUploadProgress
        progress={currentProgress}
        status={currentStatus}
        errorMessage={generalError}
        fileName={currentFileName}
      />

      {/* Information / avertissement sur la sélection (surplus ignoré) */}
      {generalNotice && (
        <div className="alert alert-info text-xs rounded-xl py-2.5 flex items-center gap-2 bg-info/10 text-info border border-info/20">
          <Info className="w-4 h-4 flex-shrink-0" />
          <span>{generalNotice}</span>
        </div>
      )}

      {/* Erreur générale */}
      {generalError && currentStatus !== "error" && (
        <div className="alert alert-error text-xs rounded-xl py-2.5 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{generalError}</span>
        </div>
      )}

      {/* Grille des photos déjà ajoutées */}
      {displayItems.length > 0 && (
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-xs text-base-content/60">
            <span>Galerie photos</span>
            <span className="text-[11px]">
              La 1ère photo avec l&apos;étoile est l&apos;image principale
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {displayItems.map((item, idx) => (
              <ImagePreview
                key={item.id || item.url || idx}
                item={item}
                index={idx}
                total={displayItems.length}
                onSetMain={handleSetMain}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                onDelete={(index, id) => handleDelete(index, id)}
                isDeleting={isDeleting}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
