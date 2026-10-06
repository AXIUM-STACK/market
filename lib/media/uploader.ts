/**
 * lib/media/uploader.ts
 *
 * Orchestrateur central du système d'upload AXIUMarket.
 * Applique les règles métier du backend :
 *  - Formats autorisés : JPEG, PNG, WEBP
 *  - Taille max : 5 MB
 *  - Limite produit : 5 images max
 *  - Priorise ImageKit pour l'upload direct avec fallback transparent (Cloudinary, S3, Local)
 */

import { mediaApi } from "@/lib/api/media";
import { uploadImageToImageKit } from "./imagekit";
import { uploadImageToCloudinary } from "./cloudinary";
import { uploadImageToS3 } from "./s3";
import type { MediaFolder, UploadedMedia } from "@/types/api.types";

export const MAX_UPLOAD_SIZE_MB = 5;
export const MAX_UPLOAD_SIZE_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024;
export const MAX_PRODUCT_IMAGES = 5;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export interface UploadOptions {
  folder?: string;
  onProgress?: (progress: number) => void;
  signal?: AbortSignal;
}

/**
 * Validation préalable UX côté client (avant l'envoi au serveur)
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: "Aucun fichier sélectionné." };
  }

  // 1. Validation de l'extension
  const fileName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) =>
    fileName.endsWith(ext)
  );

  // 2. Validation du type MIME
  const hasValidMime = ALLOWED_IMAGE_MIME_TYPES.includes(file.type.toLowerCase());

  if (!hasValidExt && !hasValidMime) {
    return {
      valid: false,
      error: "Format non supporté. Utilisez JPG, PNG ou WEBP.",
    };
  }

  // 3. Validation de la taille maximale (5 Mo)
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      error: `Cette image dépasse la limite de ${MAX_UPLOAD_SIZE_MB} MB.`,
    };
  }

  return { valid: true };
}

/**
 * Validation de la limite de 5 images pour un produit
 */
export function validateProductImageSlots(
  currentCount: number,
  additionalCount: number
): { valid: boolean; allowedCount: number; surplusCount: number; error?: string } {
  if (currentCount >= MAX_PRODUCT_IMAGES) {
    return {
      valid: false,
      allowedCount: 0,
      surplusCount: additionalCount,
      error: `Vous avez déjà atteint la limite de ${MAX_PRODUCT_IMAGES} images pour cet article.`,
    };
  }

  const remainingSlots = Math.max(0, MAX_PRODUCT_IMAGES - currentCount);
  if (additionalCount > remainingSlots) {
    const surplus = additionalCount - remainingSlots;
    return {
      valid: false,
      allowedCount: remainingSlots,
      surplusCount: surplus,
      error: `Vous avez sélectionné ${additionalCount} images. Seules les ${remainingSlots} premières ont été retenues (limite de ${MAX_PRODUCT_IMAGES} images max par article). Les ${surplus} image(s) excédentaire(s) ne seront pas téléversées.`,
    };
  }

  return { valid: true, allowedCount: additionalCount, surplusCount: 0 };
}

/**
 * Traduction conviviale des erreurs techniques / backend en messages clairs pour l'utilisateur
 */
export function getHumanUploadErrorMessage(err: unknown): string {
  if (!err) return "Une erreur est survenue lors de l'upload.";

  const message =
    typeof err === "string"
      ? err
      : (err as any)?.message || (err as any)?.error || "";

  const code = (err as any)?.code || "";
  const status = (err as any)?.status;

  if (code === "FILE_TOO_LARGE" || status === 413 || message.includes("413") || message.includes("too large")) {
    return `L'image est trop volumineuse. La taille maximale est de ${MAX_UPLOAD_SIZE_MB} MB.`;
  }

  if (code === "INVALID_IMAGE_FORMAT" || message.includes("Format non supporté")) {
    return "Format non supporté. Utilisez JPG, PNG ou WEBP.";
  }

  if (code === "MAX_IMAGES_LIMIT_REACHED" || message.includes("MAX_IMAGES_LIMIT")) {
    return "Vous avez atteint la limite de 5 images autorisées pour ce produit.";
  }

  if (code === "IMAGEKIT_NOT_CONFIGURED") {
    return "Le service d'hébergement d'images (ImageKit) n'est pas configuré sur le serveur.";
  }

  if (code === "CLOUDINARY_NOT_CONFIGURED") {
    return "Le service Cloudinary n'est pas configuré sur le serveur.";
  }

  if (code === "S3_NOT_CONFIGURED") {
    return "Le stockage S3 n'est pas configuré sur le serveur.";
  }

  if (status === 401 || code === "TOKEN_EXPIRED" || code === "INVALID_TOKEN") {
    return "Votre session a expiré. Veuillez vous reconnecter.";
  }

  if (status === 403) {
    return "Vous n'avez pas l'autorisation de modifier cette ressource.";
  }

  return message || "Une erreur est survenue lors du téléversement de l'image.";
}

/**
 * Stratégie d'upload polyvalente privilégiant ImageKit avec bascule transparente
 */
export const mediaUploader = {
  async upload(file: File, options?: UploadOptions): Promise<UploadedMedia> {
    // Validation client préalable (format JPG/PNG/WEBP, taille <= 5 MB)
    const check = validateImageFile(file);
    if (!check.valid) {
      throw new Error(check.error || "Fichier invalide.");
    }

    // 1. Priorité absolue : Upload direct côté client vers ImageKit
    try {
      return await uploadImageToImageKit(file, {
        folder: options?.folder || "uploads",
        onProgress: options?.onProgress,
        signal: options?.signal,
      });
    } catch (imageKitErr: any) {
      const errMsg = imageKitErr?.message || "";
      // Si l'utilisateur a annulé, ne pas tenter d'autre envoi
      if (errMsg.includes("annulé") || errMsg.includes("interrompu")) {
        throw imageKitErr;
      }

      // Si erreur d'authentification utilisateur (401/403), propager immédiatement
      if (imageKitErr?.status === 401 || imageKitErr?.status === 403) {
        throw imageKitErr;
      }

      console.warn("Échec téléversement direct ImageKit, bascule vers endpoint FastAPI avec stockage ImageKit:", imageKitErr);

      // 2. Relais serveur via FastAPI en ciblant explicitement ImageKit (provider=imagekit)
      try {
        const res = await mediaApi.uploadGeneric(
          file,
          (options?.folder as MediaFolder) || "uploads",
          "imagekit"
        );
        return {
          fileId: res.file_id || "",
          url: res.url,
          fileName: file.name,
          provider: "imagekit",
        };
      } catch (localErr) {
        throw new Error(
          getHumanUploadErrorMessage(imageKitErr) ||
            getHumanUploadErrorMessage(localErr)
        );
      }
    }
  },
};
