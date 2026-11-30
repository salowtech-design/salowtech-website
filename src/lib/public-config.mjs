// Public browser configuration. This is a site key, not the server verification secret.
// Registered widget: Salowtech website enquiries, company Cloudflare account.
export const DEFAULT_TURNSTILE_SITE_KEY = '0x4AAAAAAGL94KdvY9JAu5VH';

export function resolveTurnstileSiteKey(override) {
  const value = (typeof override === 'string' ? override.trim() : '') || DEFAULT_TURNSTILE_SITE_KEY;
  if (!/^0x[A-Za-z0-9_-]{20,64}$/.test(value)) {
    throw new Error('A valid public Turnstile site key is required.');
  }
  return value;
}
