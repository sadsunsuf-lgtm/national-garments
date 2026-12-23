// The public web address of the shop. Set SITE_URL (Cloudflare variable or
// .env) to the real domain once it exists, e.g. https://nationalgarments.pk
export function getSiteUrl(): string {
  const url = process.env.SITE_URL || 'https://national-garments.sadsunsuf.workers.dev'
  return url.replace(/\/+$/, '')
}

// Search engines may only list the site when ALLOW_INDEXING is "true"
// (set in wrangler.jsonc for the live site; off on your own computer).
export function isIndexingAllowed(): boolean {
  return process.env.ALLOW_INDEXING === 'true'
}

export const SITE_NAME = 'National Garments'
export const SITE_DESCRIPTION =
  "Kids' clothing in Pakistan: Baby Flora outfits for girls and kurta shalwar and waistcoat sets for boys. Prices in PKR, Cash on Delivery."
