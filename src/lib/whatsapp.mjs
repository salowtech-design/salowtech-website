/**
 * Canonical WhatsApp link generator.
 * Single source of truth for every wa.me link on the site.
 * Encoding matches the verified canonical form (application/x-www-form-urlencoded):
 * space -> '+', and ! ' ( ) * percent-encoded, newlines %0A.
 * PreviewSheetModal.astro carries an inline copy (its script is is:inline and cannot
 * import); tests/whatsapp-links.test.mjs drift-guards the two copies.
 */

export const WHATSAPP_NUMBER = "916351788935";

export function canonicalWhatsAppLink(message) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (!message) return base;
  const encoded = encodeURIComponent(message)
    .replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%20/g, "+");
  return `${base}?text=${encoded}`;
}
