/**
 * lib/media/cloudinary.ts
 *
 * Téléversement direct vers Cloudinary.
 * La signature est générée côté FastAPI via POST /api/v1/media/cloudinary-auth.
 * Aucune clé secrète Cloudinary n'est exposée sur le frontend.
 */

import { mediaApi } from "@/lib/api/media";
import type { UploadedMedia } from "@/types/api.types";

export interface CloudinaryUploadOptions {
  folder?: string;
  onProgress?: (progress: number) => void;
  signal?: AbortSignal;
}

export async function uploadImageToCloudinary(
  file: File,
  options?: CloudinaryUploadOptions
): Promise<UploadedMedia> {
  const folder = options?.folder || "uploads";
  const auth = await mediaApi.getCloudinaryAuth(folder as any);

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", auth.api_key);
  formData.append("timestamp", String(auth.timestamp));
  formData.append("signature", auth.signature);
  if (auth.folder) {
    formData.append("folder", auth.folder);
  }

  const uploadEndpoint =
    auth.upload_url ||
    `https://api.cloudinary.com/v1_1/${auth.cloud_name}/image/upload`;

  return new Promise<UploadedMedia>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    if (options?.signal) {
      options.signal.addEventListener("abort", () => {
        xhr.abort();
        reject(new Error("Téléversement Cloudinary annulé."));
      });
    }

    if (xhr.upload && options?.onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.min(
            100,
            Math.max(0, Math.round((event.loaded / event.total) * 100))
          );
          options.onProgress?.(percent);
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          const result: UploadedMedia = {
            fileId: data.public_id || "",
            url: data.secure_url || data.url || "",
            fileName: data.original_filename || file.name,
            width: data.width,
            height: data.height,
            provider: "cloudinary",
          };
          resolve(result);
        } catch {
          reject(new Error("Réponse Cloudinary invalide."));
        }
      } else {
        let errorMsg = `Erreur Cloudinary (${xhr.status})`;
        try {
          const errData = JSON.parse(xhr.responseText);
          errorMsg = errData.error?.message || errorMsg;
        } catch {
          // Message par défaut
        }
        reject(new Error(errorMsg));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Échec de connexion au serveur Cloudinary."));
    };

    xhr.open("POST", uploadEndpoint);
    xhr.send(formData);
  });
}
