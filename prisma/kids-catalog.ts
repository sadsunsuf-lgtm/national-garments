// Kids catalog: Baby Flora (girls) and Boys.
//
// To add a product:
//   1. Put its picture in public/images/kids/girls/ or public/images/kids/boys/
//   2. Add one entry to GIRLS_PRODUCTS or BOYS_PRODUCTS below
//   3. Run `npm run db:seed`
//
// Prices come from the size tables below, so you never type a price per product.

export const KIDS_BRAND = {
  name: 'Baby Flora',
  slug: 'baby-flora',
  tagline: 'Girls collection',
  originCity: '', // ask the client
  description: 'Baby Flora by National: dresses and outfits for girls, sizes 18 to 28.',
  isPlaceholder: false,
}

export const BOYS_BRAND = {
  name: 'National Garments',
  slug: 'national-garments',
  tagline: 'Boys collection',
  originCity: '', // ask the client
  description: 'National Garments boys collection: kurta shalwar, waistcoat sets and festive wear.',
  isPlaceholder: false,
}

export const KIDS_CATEGORIES = [
  {
    name: 'Girls (Baby Flora)',
    slug: 'girls',
    description: 'Baby Flora girls collection, sizes 18 to 28.',
    sortOrder: 0,
  },
  {
    name: 'Boys',
    slug: 'boys',
    description: 'Boys collection: kurta shalwar, waistcoat sets and festive wear.',
    sortOrder: 0,
  },
]

// Price per size, in PKR.
export const GIRLS_SIZE_PRICES: Record<string, number> = {
  '18': 1400,
  '20': 1400,
  '22': 1400,
  '24': 1600,
  '26': 1600,
  '28': 1600,
}

// Boys (from Sana, Dec 17): sizes 14 to 22 cost Rs 2,000; sizes 24 to 30 cost Rs 2,200.
export const BOYS_SIZE_PRICES: Record<string, number> = {
  '14': 2000,
  '16': 2000,
  '18': 2000,
  '20': 2000,
  '22': 2000,
  '24': 2200,
  '26': 2200,
  '28': 2200,
  '30': 2200,
}

// Crossed-out "was" price shown next to every price (from Sana, Dec 17):
// Rs 1,400 was Rs 2,400; 1,600 was 2,600; 2,000 was 3,000; 2,200 was 3,200.
// Set to 0 to stop showing crossed-out prices.
export const SALE_DISCOUNT_PKR = 1000

const sizeRange = (from: number, to: number) => {
  const out: string[] = []
  for (let n = from; n <= to; n += 2) out.push(String(n))
  return out
}

export interface KidsProductEntry {
  slug: string // unique, lowercase-with-dashes, e.g. 'flora-pink-frock'
  title: string
  image: string // e.g. '/images/kids/girls/pink-frock.jpg'
  colorName: string // the colour shown in the picture
  colorHex?: string
  otherColors?: string[] // more colours from the client's colour chart (same sizes and prices)
  fabric?: string
  care?: string
  description?: string
  sizes?: string[] // girls default 18 to 28; boys default 14 to 24
  stockPerSize?: number // defaults to 10
  isFeatured?: boolean
  hidden?: boolean // true = not shown in the shop
}

// Sizes and descriptions were read from the product pictures. Check them.
export const GIRLS_PRODUCTS: KidsProductEntry[] = [
  {
    slug: 'flora-denim-waistcoat-jeans-set',
    title: 'Denim Waistcoat & Jeans Set',
    image: '/images/kids/girls/baby-flora-01.jpg',
    colorName: 'Denim Blue',
    isFeatured: true,
  },
  {
    slug: 'flora-denim-dreams-peplum-set',
    fabric: 'Premium acid-wash denim',
    care: 'Hand wash only',
    title: 'Denim Dreams Peplum Set',
    image: '/images/kids/girls/baby-flora-02.jpg',
    colorName: 'Denim Blue',
    description: 'Chic denim peplum set. Design no. DD104. Hand wash only.',
    isFeatured: true,
  },
  {
    slug: 'flora-faux-fur-waistcoat-frock',
    fabric: 'Cotton-blend knit with faux fur',
    title: 'Faux Fur Waistcoat Frock',
    image: '/images/kids/girls/baby-flora-03.jpg',
    colorName: 'Mocha',
    otherColors: ['Lavender', 'Beige'],
    description: 'Soft-touch cotton-blend frock with faux fur waistcoat. Design no. BF-601 to BF-603.',
    isFeatured: true,
  },
  {
    slug: 'flora-winter-faux-fur-suit',
    fabric: 'Faux fur and soft satin',
    title: 'Winter Faux Fur Suit',
    image: '/images/kids/girls/baby-flora-04.jpg',
    colorName: 'Peach Pink',
    otherColors: ['Mint'],
    description: 'Cosy winter suit with faux fur. Design no. BF-W001 (Mint), BF-W002 (Peach Pink).',
    isFeatured: true,
  },
  {
    slug: 'flora-pink-floral-frock-bunny-bag',
    title: 'Pink Floral Frock with Bunny Bag',
    image: '/images/kids/girls/baby-flora-05.jpg',
    colorName: 'Pink',
    sizes: ['18', '20', '24'],
  },
  {
    slug: 'flora-denim-vest-collar-shirt-set',
    // Hidden until the client sends a new photo: the current one has placeholder
    // text ("Unique ID, e.g., BF-DV-28") and a brooch that looks like a famous brand logo.
    hidden: true,
    title: 'Denim Vest & Collar Shirt Set',
    image: '/images/kids/girls/baby-flora-06.jpg',
    colorName: 'Denim Blue',
  },
  {
    slug: 'flora-striped-tutu-frock',
    title: 'Striped Tutu Frock with Bag',
    image: '/images/kids/girls/baby-flora-07.jpg',
    colorName: 'Multi Stripe',
    sizes: ['18', '20', '22'],
  },
  {
    slug: 'flora-grey-floral-peplum-frock',
    title: 'Grey Floral Peplum Frock with Bag',
    image: '/images/kids/girls/baby-flora-08.jpg',
    colorName: 'Grey Floral',
  },
]

export const BOYS_PRODUCTS: KidsProductEntry[] = [
  {
    slug: 'boys-embroidered-waistcoat-kurta-set',
    title: 'Embroidered Waistcoat Kurta Set',
    image: '/images/kids/boys/boys-01.jpg',
    colorName: 'State Blue',
    sizes: sizeRange(14, 24),
    otherColors: ['Burgundy', 'Earth Brown'],
    description: 'Design no. NG-ET-001.',
    isFeatured: true,
  },
  {
    slug: 'boys-grey-kurta-pajama-waistcoat',
    fabric: 'Wash & wear',
    title: 'Grey Kurta Pajama with Waistcoat',
    image: '/images/kids/boys/boys-02.jpg',
    colorName: 'Grey',
    sizes: sizeRange(14, 30),
    description: 'Wash & wear fabric. Design no. 2256.',
  },
  {
    slug: 'boys-khaki-kurta-shalwar',
    title: 'Khaki Kurta Shalwar with Waistcoat',
    image: '/images/kids/boys/boys-03.jpg',
    colorName: 'Khaki',
    sizes: sizeRange(14, 30),
    description: 'Design no. 5009.',
  },
  {
    slug: 'boys-fancy-febron-prince-suit',
    fabric: 'Fancy Febron',
    title: 'Fancy Febron Prince Suit',
    image: '/images/kids/boys/boys-04.jpg',
    colorName: 'Dark Brown',
    sizes: sizeRange(14, 30),
    otherColors: ['Dark Purple', 'Dark Maroon', 'Royal Blue', 'Dark Blue'],
    description: 'Fancy Febron fabric. Design no. NG-BR-01.',
    isFeatured: true,
  },
  {
    slug: 'boys-black-sequin-kurta',
    title: 'Black Sequin Festive Kurta',
    image: '/images/kids/boys/boys-05.jpg',
    colorName: 'Black',
    sizes: sizeRange(14, 24),
    description: 'Design no. 324.',
  },
  {
    slug: 'boys-olive-kurta-waistcoat',
    title: 'Olive Kurta Shalwar with Waistcoat',
    image: '/images/kids/boys/boys-06.jpg',
    colorName: 'Olive/Khaki',
    otherColors: ['Lavender/Rose-tinted Grey', 'Tan/Camel', 'Pale Blue/Grey'],
    sizes: sizeRange(14, 30),
  },
  {
    slug: 'boys-purple-embroidered-waistcoat-set',
    title: 'Purple Embroidered Waistcoat Set',
    image: '/images/kids/boys/boys-07.jpg',
    colorName: 'Purple',
    sizes: sizeRange(14, 30),
    otherColors: ['Lavender', 'Grey', 'Brown', 'Mauve'],
    description: 'Design no. NG-4028.',
    isFeatured: true,
  },
  {
    slug: 'boys-light-blue-waistcoat-kurta',
    fabric: 'Premium cotton blend',
    title: 'Light Blue Waistcoat Kurta',
    image: '/images/kids/boys/boys-08.jpg',
    colorName: 'Light Blue',
    sizes: sizeRange(14, 24),
    otherColors: ['Silver-Grey', 'Mauve/Taupe', 'Charcoal Grey', 'Dark Plum'],
    description: 'Premium cotton blend. Design no. NG-4501.',
  },
  {
    slug: 'boys-brown-waistcoat-shalwar-kameez',
    fabric: 'Premium cotton blend',
    care: 'Gentle machine wash',
    title: 'Brown Waistcoat Shalwar Kameez',
    image: '/images/kids/boys/boys-09.jpg',
    colorName: 'Earth Brown',
    sizes: sizeRange(14, 24),
    otherColors: ['Burgundy', 'State Grey'],
    description: 'Premium cotton blend. Design no. NG001.',
  },
  {
    slug: 'boys-brown-koti-shalwar-kameez',
    fabric: 'Koti: jute/jacquard. Kameez: Maloki',
    title: 'Brown Koti Shalwar Kameez',
    image: '/images/kids/boys/boys-10.jpg',
    colorName: 'Dark Brown',
    otherColors: ['Chocolate Brown', 'Cream Beige', 'Steel Grey', 'Navy Blue'],
    sizes: sizeRange(14, 24),
    description: 'Koti in jute/jacquard, shalwar kameez in Maloki. Design no. NG-101.',
  },
  {
    slug: 'boys-deep-indigo-waistcoat-kurta',
    title: 'Deep Indigo Waistcoat Kurta',
    image: '/images/kids/boys/boys-11.jpg',
    colorName: 'Deep Indigo',
    sizes: sizeRange(14, 24),
    otherColors: ['Slate Grey', 'Sandstone Beige', 'Chocolate Brown'],
    description: 'Design no. NG-BOY-600.',
  },
  {
    slug: 'boys-sky-blue-embroidered-kurta',
    fabric: 'Maloki (premium textured cotton)',
    title: 'Sky Blue Embroidered Kurta',
    image: '/images/kids/boys/boys-12.jpg',
    colorName: 'Sky Blue',
    sizes: sizeRange(14, 24),
    otherColors: ['Powder Blue', 'Peach Gold', 'Aubergine/Dusty Rose', 'Aqua Green'],
    description: 'Maloki premium textured cotton. Design no. NG-EBT-24.',
    isFeatured: true,
  },
]

// Swatch colours for the product page buttons (display only, close to the chart).
const SWATCHES: Record<string, string> = {
  lavender: '#B9A7D6', mocha: '#7B5B4C', beige: '#E3D3B8', mint: '#A8DCC6', 'peach pink': '#F4B8A4',
  'state blue': '#56789A', burgundy: '#7A1F35', 'earth brown': '#6B4A33', 'dark purple': '#3E2350',
  'dark brown': '#4A3022', 'dark maroon': '#5C1A22', 'royal blue': '#2846A0', 'dark blue': '#1C2A4D',
  'olive/khaki': '#8A8553', 'lavender/rose-tinted grey': '#B8A6AE', 'tan/camel': '#C19A6B',
  'pale blue/grey': '#AEBFCC', purple: '#5E2D79', grey: '#8C8C8C', brown: '#6B4A33', mauve: '#A47E91',
  'light blue': '#8FC0E8', 'silver-grey': '#B5B5B5', 'mauve/taupe': '#A8877B', 'charcoal grey': '#4A4A4A',
  'dark plum': '#3B1D3F', 'state grey': '#6E7680', 'chocolate brown': '#4E3225', 'cream beige': '#EADFC8',
  'steel grey': '#7A7F85', 'navy blue': '#1B2440', 'deep indigo': '#2B2F5C', 'slate grey': '#6A7380',
  'sandstone beige': '#D6C3A0', 'sky blue': '#9CC7E8', 'powder blue': '#B4D3EE', 'peach gold': '#E8C29C',
  'aubergine/dusty rose': '#5D3A4E', 'aqua green': '#9FD8CF',
}
function colorHexFor(color: string) {
  return SWATCHES[color.toLowerCase()] ?? '#E7E5E4'
}

function skuPrefix(slug: string) {
  return slug.toUpperCase().replace(/[^A-Z0-9]+/g, '-')
}

// Builds the product row for seed.ts. The product's base price is the lowest
// size price; sizes that cost more get priceOverridePkr, which checkout,
// the cart and the product page already use.
export function buildKidsProduct(
  entry: KidsProductEntry,
  section: 'girls' | 'boys'
) {
  const sizes =
    entry.sizes ?? (section === 'girls' ? Object.keys(GIRLS_SIZE_PRICES) : sizeRange(14, 24))
  const priceFor = (size: string) =>
    section === 'girls'
      ? (GIRLS_SIZE_PRICES[size] ?? GIRLS_SIZE_PRICES['28'])
      : (BOYS_SIZE_PRICES[size] ?? BOYS_SIZE_PRICES['30'])
  const basePrice = Math.min(...sizes.map(priceFor))

  return {
    slug: entry.slug,
    brandSlug: section === 'girls' ? KIDS_BRAND.slug : BOYS_BRAND.slug,
    categorySlug: section,
    title: entry.title,
    description:
      entry.description ??
      (section === 'girls' ? 'Baby Flora girls outfit.' : 'National Garments boys outfit.'),
    // Only what the client's pictures say. Empty fields are hidden on the site.
    fabric: entry.fabric ?? '',
    pieceCount: '',
    careInstructions: entry.care ?? '',
    pricePkr: basePrice,
    // Every size is Rs SALE_DISCOUNT_PKR off; lib/compare-at.ts works out each size's "was" price.
    compareAtPkr: SALE_DISCOUNT_PKR > 0 ? basePrice + SALE_DISCOUNT_PKR : null,
    isFeatured: entry.isFeatured ?? false,
    isActive: !entry.hidden,
    isPlaceholder: false,
    images: [entry.image],
    // One variant per colour and size. The pictured colour keeps the old SKU
    // (SLUG-SIZE); chart colours get SLUG-COLOUR-SIZE.
    variants: [entry.colorName, ...(entry.otherColors ?? [])].flatMap((color, index) =>
      sizes.map((size) => {
        const price = priceFor(size)
        return {
          sku:
            index === 0
              ? `${skuPrefix(entry.slug)}-${size}`
              : `${skuPrefix(entry.slug)}-${skuPrefix(color)}-${size}`,
          size,
          colorName: color,
          colorHex: index === 0 && entry.colorHex ? entry.colorHex : colorHexFor(color),
          stock: entry.stockPerSize ?? 10,
          priceOverridePkr: price === basePrice ? null : price,
        }
      })
    ),
  }
}

export function getKidsProductsSeed() {
  return [
    ...GIRLS_PRODUCTS.map((p) => buildKidsProduct(p, 'girls')),
    ...BOYS_PRODUCTS.map((p) => buildKidsProduct(p, 'boys')),
  ]
}
