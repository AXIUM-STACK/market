/**
 * utils/whatsapp.ts
 *
 * Utilitaires pour la construction et l'ouverture de liens WhatsApp.
 * Priorise toujours le champ `whatsapp_url` précalculé par le backend FastAPI.
 */

/**
 * Nettoie un numéro de téléphone pour le format wa.me/.
 * Supprime les espaces, tirets, parenthèses et le "+" initial.
 */
export function cleanPhoneNumber(phone?: string | null): string {
  if (!phone) return "";
  return phone.replace(/[\s\-()]/g, "").replace(/^\+/, "");
}

/**
 * Construit un lien wa.me à partir d'un numéro de téléphone.
 *
 * @param contact - Le numéro WhatsApp
 * @param message - Message pré-rempli optionnel
 */
export function buildWhatsAppLink(
  contact?: string | null,
  message?: string
): string | null {
  if (!contact) return null;

  const cleaned = cleanPhoneNumber(contact);
  if (!/^\d{7,15}$/.test(cleaned)) {
    return null;
  }

  const base = `https://wa.me/${cleaned}`;
  if (message) {
    return `${base}?text=${encodeURIComponent(message)}`;
  }
  return base;
}

/**
 * Retourne le lien WhatsApp à ouvrir :
 * - Utilise en priorité `directWhatsappUrl` généré par le backend s'il existe
 * - Sinon construit un lien via le numéro WhatsApp
 */
export function resolveWhatsAppUrl(
  directWhatsappUrl?: string | null,
  fallbackNumber?: string | null,
  fallbackMessage?: string
): string | null {
  if (directWhatsappUrl && directWhatsappUrl.trim() !== "") {
    return directWhatsappUrl;
  }
  return buildWhatsAppLink(fallbackNumber, fallbackMessage);
}
