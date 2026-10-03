/**
 * lib/media/imagekit.ts
 *
 * Implémentation du téléversement direct vers ImageKit.
 * Ne stocke et n'expose JAMAIS la clé privée ImageKit côté frontend.
 * Les jetons temporaires (token, signature, expire) sont générés par FastAPI via GET /api/v1/media/imagekit-auth.
 */

import { mediaApi } from "@/lib/api/media";
import type { UploadedMedia } from "@/types/api.types";

export interface ImageKitUploadOptions {
  folder?: string;
  onProgress?: (progress: number) => void;
  signal?: AbortSignal;
}

/**
 * Upload direct vers ImageKit avec suivi de la progression via XMLHttpRequest
 */
export async function uploadImageToImageKit(
  file: File,
  options?: ImageKitUploadOptions
): Promise<UploadedMedia> {
  // 1. Récupération des credentials temporaires via FastAPI
  const auth = await mediaApi.getImageKitAuth();
  const publicKey = auth.publicKey || process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;

  if (!auth.token || !auth.signature || !publicKey) {
    throw new Error("Authentification ImageKit incomplète reçue du serveur.");
  }

  const uploadEndpoint =
    auth.upload_url || "https://upload.imagekit.io/api/v1/files/upload";

  // 2. Préparation du FormData pour ImageKit
  const formData = new FormData();
  formData.append("file", file);
  formData.append("fileName", file.name);
  formData.append("publicKey", publicKey);
  formData.append("signature", auth.signature);
  formData.append("expire", String(auth.expire));
  formData.append("token", auth.token);
  formData.append("useUniqueFileName", "true");
  if (options?.folder) {
    formData.append("folder", options.folder.startsWith("/") ? options.folder : `/${options.folder}`);
  }

  // 3. Exécution avec XMLHttpRequest pour suivi précis de la progression
  return new Promise<UploadedMedia>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    if (options?.signal) {
      options.signal.addEventListener("abort", () => {
        xhr.abort();
        reject(new Error("Téléversement annulé par l'utilisateur."));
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
            fileId: data.fileId || data.file_id || "",
            url: data.url || "",
            fileName: data.name || data.fileName || file.name,
            filePath: data.filePath || data.file_path,
            width: data.width,
            height: data.height,
            provider: "imagekit",
          };
          resolve(result);
        } catch {
          reject(new Error("Réponse ImageKit invalide."));
        }
      } else {
        let errorMsg = `Erreur ImageKit (${xhr.status})`;
        try {
          const errData = JSON.parse(xhr.responseText);
          errorMsg = errData.message || errData.help || errorMsg;
        } catch {
          // Utiliser le message par défaut
        }
        reject(new Error(errorMsg));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Échec de la connexion au serveur ImageKit."));
    };

    xhr.onabort = () => {
      reject(new Error("Téléversement interrompu."));
    };

    xhr.open("POST", uploadEndpoint);
    xhr.send(formData);
  });
}
