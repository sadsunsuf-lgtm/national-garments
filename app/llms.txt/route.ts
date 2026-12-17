import { prisma } from '@/lib/prisma'
import { getSiteUrl } from '@/lib/site'
import { STORE_INFO } from '@/lib/store-info'

export const dynamic = 'force-dynamic'

// /llms.txt: a short plain-text guide to the shop for AI assistants
// (see https://llmstxt.org). Only facts the client confirmed.
export async function GET() {
  const siteUrl = getSiteUrl()
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { slug: true, title: true, category: { select: { slug: true } } },
    orderBy: { title: 'asc' },
  })
  const list = (category: string) =>
    products
      .filter((p) => p.category.slug === category)
      .map((p) => `- [${p.title}](${siteUrl}/products/${p.slug})`)
      .join('\n')

  const body = `# ${STORE_INFO.name}

> Kids' clothing shop in Pakistan. "Baby Flora by National" outfits for girls and National Garments kurta shalwar and waistcoat sets for boys. Prices are in Pakistani Rupees (PKR).

## Prices
- Girls (Baby Flora): sizes 18, 20 and 22 cost Rs 1,400; sizes 24, 26 and 28 cost Rs 1,600.
- Boys (National Garments): sizes 14 to 22 cost Rs 2,000; sizes 24 to 30 cost Rs 2,200.
- Every price is shown with a crossed-out regular price Rs 1,000 higher (sale).
- Many designs come in several colours; each product page lists the colours and sizes.

## Ordering and payment
- Cash on Delivery, or bank transfer to Meezan Bank (account details are shown after placing an order).
- Orders can be tracked at ${siteUrl}/orders/track with the order number and mobile number.

## Contact
- Phone / WhatsApp: ${STORE_INFO.phone}
- Email: ${STORE_INFO.email}

## Main pages
- [Shop all](${siteUrl}/shop)
- [Girls (Baby Flora)](${siteUrl}/shop?category=girls)
- [Boys](${siteUrl}/shop?category=boys)
- [Brands](${siteUrl}/brands)

## Girls' products
${list('girls')}

## Boys' products
${list('boys')}
`
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
