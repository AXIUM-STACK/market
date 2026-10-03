/**
 * lib/media/s3.ts
 *
 * Téléversement direct vers stockage compatible S3 via URL pré-signée.
 * FastAPI génère l'URL pré-signée via POST /api/v1/media/presign-upload.
 */

import { mediaApi } from "@/lib/api/media";
import type { UploadedMedia, MediaFolder } from "@/types/api.types";

export interface S3UploadOptions {
  folder?: MediaFolder;
  onProgress?: (progress: number) => void;
  signal?: AbortSignal;
}

export async function uploadImageToS3(
  file: File,
  options?: S3UploadOptions
): Promise<UploadedMedia> {
  const folder = options?.folder || "uploads";
  const presigned = await mediaApi.getPresignedUpload({
    provider: "s3",
    filename: file.name,
    content_type: file.type,
    folder,
  });

  const formData = new FormData();
  if (presigned.fields) {
    Object.entries(presigned.fields).forEach(([k, v]) => {
      formData.append(k, v);
    });
  }
  formData.append("file", file);

  return new Promise<UploadedMedia>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    if (options?.signal) {
      options.signal.addEventListener("abort", () => {
        xhr.abort();
        reject(new Error("Téléversement S3 annulé."));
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
        resolve({
          fileId: presigned.file_id,
          url: presigned.file_url,
          fileName: file.name,
          provider: "s3",
        });
      } else {
        reject(new Error(`Échec du téléversement S3 (${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Erreur de connexion au stockage S3."));
    };

    xhr.open("POST", presigned.upload_url);
    xhr.send(formData);
  });
}
