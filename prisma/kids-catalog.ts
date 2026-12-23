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
  moreImages?: string[] // more pictures of the same outfit, shown in the product page gallery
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
    moreImages: ['/images/kids/girls/baby-flora-03-2.jpg', '/images/kids/girls/baby-flora-03-3.jpg', '/images/kids/girls/baby-flora-03-4.jpg'],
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
    moreImages: ['/images/kids/girls/baby-flora-04-2.jpg'],
    colorName: 'Peach Pink',
    otherColors: ['Mint'],
    description: 'Cosy winter suit with faux fur. Design no. BF-W001 (Mint), BF-W002 (Peach Pink).',
    isFeatured: true,
  },
  {
    slug: 'flora-pink-floral-frock-bunny-bag',
    title: 'Floral Frock with Bunny Bag',
    image: '/images/kids/girls/baby-flora-05.jpg',
    moreImages: ['/images/kids/girls/baby-flora-08.jpg', '/images/kids/girls/baby-flora-05-2.jpg', '/images/kids/girls/baby-flora-05-3.jpg', '/images/kids/girls/baby-flora-05-4.jpg'],
    colorName: 'Pink',
    otherColors: ['Grey', 'Mint Green'],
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
    moreImages: ['/images/kids/girls/baby-flora-07-2.jpg', '/images/kids/girls/baby-flora-07-3.jpg', '/images/kids/girls/baby-flora-07-4.jpg', '/images/kids/girls/baby-flora-07-5.jpg'],
    colorName: 'Yellow Stripe',
    otherColors: ['Peach Stripe', 'Blue Stripe', 'Brown Stripe'],
    sizes: ['18', '20', '22'],
  },
  {
    slug: 'flora-grey-floral-peplum-frock',
    // Hidden: the same outfit as flora-pink-floral-frock-bunny-bag, which now has all its colours.
    hidden: true,
    title: 'Grey Floral Peplum Frock with Bag',
    image: '/images/kids/girls/baby-flora-08.jpg',
    colorName: 'Grey Floral',
  },
  {
    // Added Dec 22. No size in the pictures: usual girls' sizes (Sana: same for every product).
    slug: 'flora-teddy-charm-frock',
    title: 'White Top Frock with Teddy Charm',
    image: '/images/kids/girls/baby-flora-09.jpg',
    moreImages: ['/images/kids/girls/baby-flora-09-2.jpg', '/images/kids/girls/baby-flora-09-3.jpg'],
    colorName: 'Grey',
    otherColors: ['Dark Plum', 'Green'],
    description: 'Frock with a textured white top, puff sleeves, flower brooch, tassel belt and teddy charm.',
  },
]

export const BOYS_PRODUCTS: KidsProductEntry[] = [
  {
    slug: 'boys-embroidered-waistcoat-kurta-set',
    fabric: 'Premium cotton blend',
    care: 'Gentle machine wash',
    title: 'Embroidered Waistcoat Kurta Set',
    image: '/images/kids/boys/boys-01.jpg',
    moreImages: ['/images/kids/boys/boys-09.jpg', '/images/kids/boys/boys-01-2.jpg', '/images/kids/boys/boys-01-3.jpg'],
    colorName: 'State Blue',
    sizes: sizeRange(14, 24),
    otherColors: ['Burgundy', 'Earth Brown', 'State Grey'],
    description: 'Premium cotton blend. Design no. NG-ET-001 (State Blue), NG001 (Earth Brown).',
    isFeatured: true,
  },
  {
    slug: 'boys-grey-kurta-pajama-waistcoat',
    // Other colours are swatches without names in the client's picture; the names here describe them.
    fabric: 'Wash & wear',
    title: 'Grey Kurta Pajama with Waistcoat',
    image: '/images/kids/boys/boys-02.jpg',
    moreImages: ['/images/kids/boys/boys-02-2.jpg'],
    colorName: 'Grey',
    otherColors: ['Beige', 'Light Blue', 'Olive', 'Mauve'],
    sizes: sizeRange(14, 30),
    description: 'Wash & wear fabric. Design no. 2256.',
  },
  {
    slug: 'boys-khaki-kurta-shalwar',
    // Other colours are swatches without names in the client's picture; the names here describe them.
    title: 'Khaki Kurta Shalwar with Waistcoat',
    image: '/images/kids/boys/boys-03.jpg',
    moreImages: ['/images/kids/boys/boys-03-2.jpg'],
    colorName: 'Khaki',
    otherColors: ['Yellow', 'Maroon', 'Royal Blue', 'Sage Green', 'Blue', 'Lavender'],
    sizes: sizeRange(14, 30),
    description: 'Design no. 5009.',
  },
  {
    slug: 'boys-fancy-febron-prince-suit',
    fabric: 'Fancy Febron',
    title: 'Fancy Febron Prince Suit',
    image: '/images/kids/boys/boys-04.jpg',
    moreImages: ['/images/kids/boys/boys-04-2.jpg', '/images/kids/boys/boys-04-3.jpg', '/images/kids/boys/boys-04-4.jpg', '/images/kids/boys/boys-04-5.jpg'],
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
    moreImages: ['/images/kids/boys/boys-05-2.jpg'],
    colorName: 'Black',
    sizes: sizeRange(14, 24),
    description: 'Design no. 324.',
  },
  {
    slug: 'boys-olive-kurta-waistcoat',
    title: 'Olive Kurta Shalwar with Waistcoat',
    image: '/images/kids/boys/boys-06.jpg',
    moreImages: ['/images/kids/boys/boys-06-2.jpg'],
    colorName: 'Olive/Khaki',
    otherColors: ['Lavender/Rose-tinted Grey', 'Tan/Camel', 'Pale Blue/Grey'],
    sizes: sizeRange(14, 30),
  },
  {
    slug: 'boys-purple-embroidered-waistcoat-set',
    title: 'Purple Embroidered Waistcoat Set',
    image: '/images/kids/boys/boys-07.jpg',
    moreImages: ['/images/kids/boys/boys-07-2.jpg', '/images/kids/boys/boys-07-3.jpg'],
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
    moreImages: ['/images/kids/boys/boys-08-2.jpg', '/images/kids/boys/boys-08-3.jpg', '/images/kids/boys/boys-08-4.jpg', '/images/kids/boys/boys-08-5.jpg'],
    colorName: 'Light Blue',
    sizes: sizeRange(14, 24),
    otherColors: ['Silver-Grey', 'Mauve/Taupe', 'Charcoal Grey', 'Dark Plum'],
    description: 'Premium cotton blend. Design no. NG-4501, NG-DW-3401.',
  },
  {
    slug: 'boys-brown-waistcoat-shalwar-kameez',
    // Hidden: the same outfit as boys-embroidered-waistcoat-kurta-set, which now has all its colours.
    hidden: true,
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
    moreImages: ['/images/kids/boys/boys-11-2.jpg', '/images/kids/boys/boys-11-3.jpg', '/images/kids/boys/boys-11-4.jpg', '/images/kids/boys/boys-11-5.jpg'],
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
    moreImages: ['/images/kids/boys/boys-12-2.jpg', '/images/kids/boys/boys-12-3.jpg'],
    colorName: 'Sky Blue',
    sizes: sizeRange(14, 24),
    otherColors: ['Powder Blue', 'Peach Gold', 'Aubergine/Dusty Rose', 'Aqua Green'],
    description: 'Maloki premium textured cotton. Design no. NG-EBT-24.',
  },
  // Added Dec 22 from the client's second set of boys' pictures.
  {
    slug: 'boys-embroidered-collar-waistcoat-set',
    // Colours are shown as swatches without names in the client's picture; the names here describe them.
    title: 'Embroidered Collar Waistcoat Set',
    image: '/images/kids/boys/boys-13.jpg',
    moreImages: ['/images/kids/boys/boys-13-2.jpg'],
    colorName: 'Dark Teal',
    otherColors: ['Golden Brown', 'Blue', 'Charcoal', 'Brown'],
    sizes: sizeRange(14, 30),
    description: 'Waistcoat set with embroidered collar and pocket detail.',
  },
  {
    slug: 'boys-floral-print-waistcoat-set',
    fabric: 'Wash & wear',
    title: 'Floral Print Waistcoat Set',
    image: '/images/kids/boys/boys-14.jpg',
    moreImages: ['/images/kids/boys/boys-14-2.jpg'],
    colorName: 'White',
    otherColors: ['Off-White'],
    sizes: sizeRange(14, 30),
    description: 'Floral print waistcoat with matching cuffs and a normal shalwar. Design no. 163.',
  },
  {
    slug: 'boys-feather-embroidered-waistcoat-set',
    title: 'Feather Embroidered Waistcoat Set',
    image: '/images/kids/boys/boys-15.jpg',
    moreImages: ['/images/kids/boys/boys-15-2.jpg', '/images/kids/boys/boys-15-3.jpg'],
    colorName: 'White',
    otherColors: ['Cream'],
    sizes: sizeRange(14, 24),
    description: 'Textured waistcoat with feather embroidery. Design no. NG-WM-101 (White), NG-CM-102 (Cream).',
  },
  {
    slug: 'boys-embroidered-sherwani-set',
    title: 'Embroidered Sherwani Set',
    image: '/images/kids/boys/boys-16.jpg',
    colorName: 'White',
    otherColors: ['Cream'],
    sizes: sizeRange(14, 24),
    description: 'Embroidered open-front sherwani with matching kurta.',
  },
  {
    slug: 'boys-black-sequin-waistcoat-set',
    title: 'Black Sequin Waistcoat Set',
    image: '/images/kids/boys/boys-17.jpg',
    moreImages: ['/images/kids/boys/boys-17-2.jpg'],
    colorName: 'Black',
    sizes: sizeRange(14, 30),
    description: 'Black waistcoat with sequin detail, kameez and trousers.',
  },
  {
    slug: 'boys-royal-quilted-koti-set',
    title: 'Royal Collection Quilted Koti Set',
    image: '/images/kids/boys/boys-18.jpg',
    moreImages: ['/images/kids/boys/boys-18-2.jpg', '/images/kids/boys/boys-18-3.jpg'],
    colorName: 'Mauve-Grey',
    otherColors: ['Silver-Grey', 'Soft Blue', 'Moss Green', 'Golden-Khaki'],
    sizes: sizeRange(14, 30),
    description: 'Quilted koti with embroidery, mandarin collar and designer buttons, with matching kurta and trousers. Design no. NGK-1430-A1.',
  },
  {
    slug: 'boys-motif-embroidered-waistcoat-set',
    title: 'Embroidered Motif Waistcoat Set',
    image: '/images/kids/boys/boys-19.jpg',
    moreImages: ['/images/kids/boys/boys-19-2.jpg'],
    colorName: 'Cream',
    otherColors: ['White'],
    sizes: sizeRange(14, 24),
    description: 'Textured waistcoat with an embroidered chest motif. Design no. NG-CM-001 (Cream), NG-WH-002 (White).',
  },
  {
    slug: 'boys-heavy-embroidered-waistcoat-set',
    title: 'Fully Embroidered Waistcoat Set',
    image: '/images/kids/boys/boys-20.jpg',
    moreImages: ['/images/kids/boys/boys-20-2.jpg'],
    colorName: 'Cream',
    otherColors: ['White'],
    sizes: sizeRange(14, 24),
    description: 'Waistcoat with embroidery all over the front. Design no. NG-24-CW01.',
  },
  {
    slug: 'boys-geometric-border-sherwani-set',
    title: 'Sherwani Set with Geometric Border',
    image: '/images/kids/boys/boys-21.jpg',
    moreImages: ['/images/kids/boys/boys-21-2.jpg'],
    colorName: 'Cream',
    otherColors: ['White'],
    sizes: sizeRange(14, 24),
    description: 'Embroidered open-front sherwani with a geometric border.',
  },
  {
    slug: 'boys-scroll-embroidered-waistcoat-set',
    title: 'Scroll Embroidered Waistcoat Set',
    image: '/images/kids/boys/boys-22.jpg',
    moreImages: ['/images/kids/boys/boys-22-2.jpg'],
    colorName: 'Ivory',
    otherColors: ['Pearl White'],
    sizes: sizeRange(14, 24),
    description: 'Waistcoat with scroll embroidery and a bordered hem. Design no. NG-24-CRM-01.',
  },
  {
    slug: 'boys-tonal-embroidered-waistcoat-set',
    // Colours are shown on the clothes rail without names; the names here describe them.
    title: 'Tonal Embroidered Waistcoat Set',
    image: '/images/kids/boys/boys-23.jpg',
    moreImages: ['/images/kids/boys/boys-23-2.jpg'],
    colorName: 'Dark Brown',
    otherColors: ['Maroon', 'Green', 'Grey', 'Blue', 'Brown'],
    sizes: sizeRange(14, 24),
    description: 'Waistcoat with tonal front embroidery. Design no. NGK-2024-001.',
  },
  {
    slug: 'boys-fancy-jamawar-black-koti',
    fabric: 'Koti: fancy jamawar',
    title: 'Fancy Jamawar Black Koti Set',
    image: '/images/kids/boys/boys-24.jpg',
    colorName: 'Black',
    sizes: sizeRange(14, 24),
    description: 'Fancy jamawar koti in black with embroidered front.',
  },
  {
    slug: 'boys-fancy-panda-suit',
    title: 'Fancy Panda Suit',
    image: '/images/kids/boys/boys-25.jpg',
    colorName: 'Black',
    otherColors: ['White', 'Off White'],
    sizes: sizeRange(14, 30),
    description: 'Floral embroidered waistcoat with kameez and shalwar.',
  },
  {
    slug: 'boys-mauve-sequin-sherwani',
    // No size in the pictures; Sana confirmed the sizes on Dec 22.
    title: 'Mauve Sequin Sherwani Set',
    image: '/images/kids/boys/boys-26.jpg',
    colorName: 'Mauve',
    sizes: sizeRange(14, 24),
    description: 'Patterned sherwani with sequin detail.',
  },
  {
    slug: 'boys-sequin-waistcoat-set',
    // No size in the pictures; Sana confirmed the sizes on Dec 22.
    title: 'Sequin Waistcoat Set',
    image: '/images/kids/boys/boys-27.jpg',
    moreImages: ['/images/kids/boys/boys-27-2.jpg'],
    colorName: 'Grey',
    otherColors: ['Dusty Pink', 'Blue'],
    sizes: sizeRange(14, 24),
    description: 'Waistcoat and sleeves with sequin detail.',
  },
  {
    slug: 'boys-black-diamond-sequin-sherwani',
    // No size in the pictures; Sana confirmed the sizes on Dec 22.
    title: 'Black Diamond Sequin Sherwani Set',
    image: '/images/kids/boys/boys-28.jpg',
    colorName: 'Black',
    sizes: sizeRange(14, 24),
    description: 'Open-front sherwani with a diamond pattern and sequin detail.',
  },
  // Added Dec 23 from the client's third set of pictures.
  {
    slug: 'boys-maloki-embroidered-sherwani',
    fabric: 'Maloki',
    title: 'Maloki Embroidered Sherwani Set',
    image: '/images/kids/boys/boys-29.jpg',
    moreImages: ['/images/kids/boys/boys-29-2.jpg'],
    colorName: 'Mauve',
    otherColors: ['Beige', 'Blue-Grey', 'Sky Blue', 'Light Aqua'],
    sizes: sizeRange(14, 24),
    description: 'Open-front sherwani with a diamond pattern, sequins and a bordered hem. Design no. MAL-K301.',
  },
  {
    slug: 'boys-patch-pocket-kurta-pajama',
    // Same design number as boys-grey-kurta-pajama-waistcoat in the client's pictures, but the pockets differ.
    // The colours are swatches without names; the names here describe them.
    fabric: 'Wash & wear',
    title: 'Patch Pocket Kurta Pajama with Waistcoat',
    image: '/images/kids/boys/boys-30.jpg',
    moreImages: ['/images/kids/boys/boys-30-2.jpg', '/images/kids/boys/boys-30-3.jpg', '/images/kids/boys/boys-30-4.jpg'],
    colorName: 'Mauve',
    otherColors: ['Camel', 'Sage Green', 'Grey', 'Olive'],
    sizes: sizeRange(14, 30),
    description: 'Waistcoat with rounded patch pockets. Wash & wear fabric. Design no. 2256.',
  },
  {
    slug: 'boys-sequin-stripe-waistcoat-set',
    // No size or colour names in the pictures: usual sizes (Sana: same for every product), names describe the colours.
    title: 'Sequin Stripe Waistcoat Set',
    image: '/images/kids/boys/boys-31.jpg',
    moreImages: ['/images/kids/boys/boys-31-2.jpg', '/images/kids/boys/boys-31-3.jpg'],
    colorName: 'Plum',
    otherColors: ['Navy Blue'],
    sizes: sizeRange(14, 24),
    description: 'Waistcoat with lines of sequin and thread detail and a pocket square.',
  },
  {
    slug: 'boys-leaf-sequin-waistcoat-set',
    // No size or colour names in the pictures: usual sizes (Sana: same for every product), names describe the colours.
    title: 'Leaf Sequin Waistcoat Set',
    image: '/images/kids/boys/boys-32.jpg',
    moreImages: ['/images/kids/boys/boys-32-2.jpg'],
    colorName: 'Maroon',
    otherColors: ['Royal Blue', 'Dark Olive'],
    sizes: sizeRange(14, 24),
    description: 'Waistcoat with leaf embroidery and sequins on both shoulders.',
  },
  {
    slug: 'boys-contrast-patch-waistcoat-set',
    // Colours are swatches without names in the client's picture; the names here describe them.
    title: 'Contrast Patch Waistcoat Set',
    image: '/images/kids/boys/boys-33.jpg',
    moreImages: ['/images/kids/boys/boys-33-2.jpg'],
    colorName: 'Green',
    colorHex: '#4A6B50',
    otherColors: ['Charcoal', 'Blue', 'Olive', 'Tan'],
    sizes: sizeRange(14, 24),
    description: 'Waistcoat with contrast patches on the chest and pockets. Design no. KE-WAIST-001.',
  },
  {
    slug: 'boys-bordered-front-sherwani-set',
    // No size in the picture: usual sizes (Sana: same for every product).
    title: 'Sherwani Set with Bordered Front',
    image: '/images/kids/boys/boys-34.jpg',
    colorName: 'White',
    otherColors: ['Cream'],
    sizes: sizeRange(14, 24),
    description: 'Embroidered open-front sherwani with a border down the front and a geometric hem.',
  },
  {
    slug: 'boys-black-leaf-waistcoat-set',
    title: 'Black Leaf Embroidered Waistcoat Set',
    image: '/images/kids/boys/boys-35.jpg',
    colorName: 'Black',
    sizes: sizeRange(14, 24),
    description: 'Textured black waistcoat with embroidered collar, leaf motif and maroon pocket square, with matching kurta and normal shalwar.',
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
  white: '#FAFAF8', 'off-white': '#F6F0E0', 'off white': '#F6F0E0', cream: '#F1E6C8', ivory: '#F2E8CF',
  'pearl white': '#F0EEEC', black: '#17171A', 'dark teal': '#2B4A4D', 'golden brown': '#9A7238', blue: '#33579B',
  charcoal: '#3A393F', 'mauve-grey': '#83747A', 'soft blue': '#8AA6CF', 'moss green': '#6F8060',
  'golden-khaki': '#A98B56', maroon: '#5B1A2B', pink: '#E58FA0', 'mint green': '#A9CDB0', 'yellow stripe': '#EBCB6B',
  yellow: '#E3B43C', olive: '#85824F', camel: '#B07E4F', tan: '#B89158', 'sage green': '#6B8F6C', plum: '#5F3A44',
  'blue-grey': '#7C8294', 'light aqua': '#A3CBDA', 'dark olive': '#4C4F40',
  'peach stripe': '#F5AE98', 'blue stripe': '#A3D3EA', 'brown stripe': '#A98A80', green: '#1F4A36', 'dusty pink': '#B08A7C',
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
    images: [entry.image, ...(entry.moreImages ?? [])],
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
