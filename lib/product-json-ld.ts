import { parseImagesJson } from '@/lib/format'
import { getSiteUrl } from '@/lib/site'

interface JsonLdProduct {
  slug: string
  title: string
  description: string
  pricePkr: number
  imagesJson: string
  brand: { name: string }
  variants: { stock: number; priceOverridePkr: number | null }[]
}

// Product details in the form Google reads, so a search result can show the
// price and whether it is in stock. Only facts that are also on the page.
export function productJsonLd(product: JsonLdProduct): string {
  const siteUrl = getSiteUrl()
  const prices = product.variants.map((v) => v.priceOverridePkr ?? product.pricePkr)
  const low = prices.length ? Math.min(...prices) : product.pricePkr
  const high = prices.length ? Math.max(...prices) : product.pricePkr
  const inStock = product.variants.some((v) => v.stock > 0)
  const shared = {
    priceCurrency: 'PKR',
    availability: `https://schema.org/${inStock ? 'InStock' : 'OutOfStock'}`,
    url: `${siteUrl}/products/${product.slug}`,
  }
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    image: parseImagesJson(product.imagesJson).map((src) => new URL(src, siteUrl).href),
    brand: { '@type': 'Brand', name: product.brand.name },
    offers:
      low === high
        ? { '@type': 'Offer', price: low, ...shared }
        : {
            '@type': 'AggregateOffer',
            lowPrice: low,
            highPrice: high,
            offerCount: prices.length,
            ...shared,
          },
  }
  // Item names are typed in Admin, so "<" must not be able to close the script tag.
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
