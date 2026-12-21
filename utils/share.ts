/**
 * utils/share.ts
 *
 * Utilitaire pour le partage natif PC / Mobile de produits AXIUMarket avec :
 * 1. Ouverture directe de la fenêtre de partage native du PC (Windows Share / Web Share API)
 * 2. Synchronisation simultanée de la photo et des informations détaillées dans l'input d'envoi WhatsApp
 * 3. Pré-chargement et extraction synchrone pour garantir le respect de l'activation utilisateur (transient user activation)
 * 4. Synchronisation instantanée du presse-papiers pour le collage direct dans WhatsApp
 */

import { type Product } from "@/types/api.types";
import { formatPrice } from "./format";

export interface CachedMedia {
  file: File;
  blob: Blob;
  pngBlob?: Blob;
}

// Cache global en mémoire des fichiers images prêts pour le partage immédiat
const productMediaCache = new Map<string, CachedMedia>();

/**
 * Construit l'URL canonique vers la page produit
 */
export function getProductCanonicalUrl(produit: Product, originUrl?: string): string {
  const origin =
    originUrl ||
    (typeof window !== "undefined" && window.location.origin
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "https://market.axium.cc");

  const path =
    produit.shop_slug && produit.slug
      ? `/produits/${encodeURIComponent(produit.shop_slug)}/${encodeURIComponent(produit.slug)}`
      : `/produits/${encodeURIComponent(produit.id)}`;

  return `${origin}${path}`;
}

/**
 * Récupère l'image principale du produit
 */
export function getProductMainImage(produit: Product): string | undefined {
  return (
    produit.images?.[0]?.url ||
    (produit as any)?.thumbnail?.[0]?.key ||
    undefined
  );
}

/**
 * Prépare les données textuelles enrichies pour le partage
 * Format clair, précis et aéré pour WhatsApp, compatible légende d'image
 */
export function buildProductShareText(produit: Product, productUrl: string): string {
  const price = formatPrice(produit.price ?? (produit as any).prix, produit.currency);
  const shopName = produit.shop_name?.trim();
  const categoryName = produit.category_name?.trim() || (produit as any)?.categorie?.trim();

  // Détermination de la disponibilité
  const isOutOfStock =
    produit.status === "OUT_OF_STOCK" ||
    (produit.stock_quantity !== undefined && produit.stock_quantity <= 0);
  const stockText = isOutOfStock
    ? "Rupture temporaire"
    : produit.stock_quantity !== undefined && produit.stock_quantity > 0
    ? `En stock (${produit.stock_quantity} disponible${produit.stock_quantity > 1 ? "s" : ""})`
    : "Disponible immédiatement";

  // Description épurée
  const rawDesc = produit.description ? produit.description.replace(/\r\n/g, "\n").trim() : "";
  const maxDescLen = 180;
  const cleanDesc =
    rawDesc.length > maxDescLen
      ? `${rawDesc.slice(0, maxDescLen).trim()}…`
      : rawDesc;

  const lines: string[] = [
    `🛒 *${produit.name.trim()}*`,
    `━━━━━━━━━━━━━━━━━━`,
    `💵 *Prix :* ${price}`,
    `📦 *Disponibilité :* ${stockText}`,
  ];

  if (categoryName) {
    lines.push(`🏷️ *Catégorie :* ${categoryName}`);
  }

  if (shopName) {
    lines.push(`🏪 *Boutique :* ${shopName}`);
  }

  if (cleanDesc) {
    lines.push(`\n📝 *Description :*\n${cleanDesc}`);
  }

  lines.push(
    `\n🔗 *Voir les détails & commander sur AXIUMarket :*\n${productUrl}`
  );

  return lines.join("\n");
}

/**
 * Convertit un Blob quelconque en Blob PNG (obligatoire pour le presse-papiers Chromium)
 */
export async function convertBlobToPng(blob: Blob): Promise<Blob | null> {
  if (blob.type === "image/png") return blob;
  if (typeof window === "undefined") return null;

  return new Promise((resolve) => {
    try {
      const img = new Image();
      const url = URL.createObjectURL(blob);
      img.onload = () => {
        URL.revokeObjectURL(url);
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) return resolve(null);
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((png) => resolve(png), "image/png");
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      img.src = url;
    } catch {
      resolve(null);
    }
  });
}

/**
 * Télécharge ou convertit l'image en Blob de manière sécurisée
 */
export async function getProductImageBlob(imageUrl?: string): Promise<Blob | null> {
  if (!imageUrl || typeof window === "undefined") return null;

  let targetUrl = imageUrl;
  try {
    if (imageUrl.startsWith("/")) {
      targetUrl = `${window.location.origin}${imageUrl}`;
    } else if (!imageUrl.startsWith("http://") && !imageUrl.startsWith("https://")) {
      targetUrl = `${window.location.origin}/${imageUrl}`;
    }
  } catch {
    targetUrl = imageUrl;
  }

  // 1. Tenter un fetch direct
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(targetUrl, { mode: "cors", signal: controller.signal });
    clearTimeout(timeout);
    if (res.ok) {
      return await res.blob();
    }
  } catch {
    // Si fetch direct échoue, tenter via Canvas
  }

  // 2. Fallback via élément HTML Image + Canvas
  try {
    const blobFromCanvas = await new Promise<Blob | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      const timer = setTimeout(() => resolve(null), 4000);
      img.onload = () => {
        clearTimeout(timer);
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) return resolve(null);
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((b) => resolve(b), "image/jpeg", 0.95);
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => {
        clearTimeout(timer);
        resolve(null);
      };
      img.src = targetUrl;
    });

    if (blobFromCanvas) return blobFromCanvas;
  } catch {
    // Silencieux
  }

  return null;
}

/**
 * Précharge l'image du produit en mémoire et construit le File prêt pour le partage immédiat
 */
export async function preloadProductImage(
  imageUrl?: string,
  fileNameBase: string = "produit"
): Promise<CachedMedia | null> {
  if (!imageUrl || typeof window === "undefined") return null;

  if (productMediaCache.has(imageUrl)) {
    return productMediaCache.get(imageUrl)!;
  }

  const blob = await getProductImageBlob(imageUrl);
  if (!blob) return null;

  const mimeType = blob.type && blob.type.startsWith("image/") ? blob.type : "image/jpeg";
  const extension = mimeType.split("/")[1]?.replace("+xml", "") || "jpg";
  const safeName = `${fileNameBase.replace(/[^a-zA-Z0-9_-]/g, "_")}.${extension}`;

  try {
    const file = new File([blob], safeName, { type: mimeType });
    const cached: CachedMedia = { file, blob };
    productMediaCache.set(imageUrl, cached);

    // Pré-générer la version PNG en tâche de fond pour le presse-papier
    convertBlobToPng(blob).then((png) => {
      if (png) cached.pngBlob = png;
    });

    return cached;
  } catch {
    return null;
  }
}

/**
 * Extraction synchrone d'une image déjà chargée dans le DOM (pour zéro délai lors du clic)
 */
export function getLiveImageFromDom(fileNameBase: string = "produit"): File | null {
  if (typeof document === "undefined") return null;

  try {
    const selector =
      'main img[src*="http"], main img[src*="/"], .product-gallery img, img[alt]:not([src*="svg"])';
    const images = document.querySelectorAll<HTMLImageElement>(selector);

    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      if (img.complete && img.naturalWidth > 100) {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        ctx.drawImage(img, 0, 0);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
        const arr = dataUrl.split(",");
        const mime = arr[0].match(/:(.*?);/)?.[1] || "image/jpeg";
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        return new File([u8arr], `${fileNameBase}.jpg`, { type: mime });
      }
    }
  } catch {
    // Si canvas cross-origin sans header, fallback silencieux
  }

  return null;
}

/**
 * Copie synchrone du texte dans le presse-papiers (ne consomme PAS l'activation utilisateur du navigateur)
 */
export function copyTextSync(text: string): boolean {
  if (typeof document === "undefined") return false;

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const successful = document.execCommand("copy");
    document.body.removeChild(textarea);
    return successful;
  } catch {
    return false;
  }
}

/**
 * Copie enrichie asynchrone (Image PNG + Texte) dans le presse-papiers
 */
export async function copyRichToClipboard(
  text: string,
  imageBlob?: Blob | null
): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard) {
    return copyTextSync(text);
  }

  // Si on a une image, on tente d'écrire l'image PNG et le texte
  if (imageBlob && typeof ClipboardItem !== "undefined") {
    try {
      let pngBlob = imageBlob.type === "image/png" ? imageBlob : await convertBlobToPng(imageBlob);
      if (pngBlob) {
        try {
          const item = new ClipboardItem({
            "image/png": pngBlob,
            "text/plain": new Blob([text], { type: "text/plain" }),
          });
          await navigator.clipboard.write([item]);
          return true;
        } catch {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
          return true;
        }
      }
    } catch {
      // Fallback
    }
  }

  // Écriture du texte
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyTextSync(text);
  }
}

export type ShareResult =
  | { success: true; method: "native-files" | "native-text" | "clipboard" }
  | { success: false; cancelled: boolean; error?: string };

/**
 * Partage un produit avec sa photo et ses informations liées
 *
 * 1. Synchronise immédiatement les presses-papiers avec le texte et l'image (pour WhatsApp)
 * 2. Ouvre la fonction de partage native du PC (Windows Share) sans perte du geste utilisateur
 * 3. Si l'utilisateur choisit WhatsApp, la photo et la légende sont directement synchronisées
 */
export async function shareProduct(
  produit: Product,
  options?: {
    customUrl?: string;
  }
): Promise<ShareResult> {
  const url = options?.customUrl || getProductCanonicalUrl(produit);
  const text = buildProductShareText(produit, url);
  const imageUrl = getProductMainImage(produit);
  const safeBase = (produit.slug || `produit-${produit.id}`).replace(/[^a-zA-Z0-9_-]/g, "_");

  // 1. Récupération immédiate du fichier image (mémoire ou DOM de façon synchrone)
  let cached = imageUrl ? productMediaCache.get(imageUrl) : undefined;
  let imageFile: File | null = cached?.file || null;
  let imageBlob: Blob | null = cached?.blob || null;

  if (!imageFile) {
    imageFile = getLiveImageFromDom(safeBase);
    if (imageFile) {
      imageBlob = imageFile;
    }
  }

  // 2. Synchronisation synchrone du presse-papiers (le texte est immédiatement prêt pour WhatsApp)
  copyTextSync(text);

  // 3. Déclenchement direct du partage natif PC / Mobile
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    // Si partage avec fichier image supporté par le système d'exploitation
    if (imageFile && typeof navigator.canShare === "function") {
      const filePayload: ShareData = {
        title: produit.name,
        text,
        files: [imageFile],
      };

      if (navigator.canShare(filePayload)) {
        try {
          // Ouvre immédiatement la fenêtre de partage du PC (Windows Share)
          await navigator.share(filePayload);

          // Synchronisation d'arrière-plan du presse-papiers riche
          copyRichToClipboard(text, cached?.pngBlob || imageBlob).catch(() => {});
          return { success: true, method: "native-files" };
        } catch (err: any) {
          if (err.name === "AbortError") {
            return { success: false, cancelled: true };
          }
          // Si le partage de fichier est rejeté par l'OS, tenter le texte
        }
      }
    }

    // Partage natif sans fichier
    try {
      await navigator.share({
        title: produit.name,
        text,
      });

      copyRichToClipboard(text, cached?.pngBlob || imageBlob).catch(() => {});
      return { success: true, method: "native-text" };
    } catch (err: any) {
      if (err.name === "AbortError") {
        return { success: false, cancelled: true };
      }
    }
  }

  // 4. Si navigator.share n'est pas disponible sur le PC/navigateur :
  await copyRichToClipboard(text, cached?.pngBlob || imageBlob);
  return { success: true, method: "clipboard" };
}
