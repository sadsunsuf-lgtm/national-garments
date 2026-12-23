// Prices, sizes and colours used by the catalogue file (prisma/kids-catalog.ts)
// and by the "Add item" form in the admin screen.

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

// Swatch colours for the product page buttons (display only, close to the chart).
export const SWATCHES: Record<string, string> = {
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
export function colorHexFor(color: string) {
  return SWATCHES[color.toLowerCase()] ?? '#E7E5E4'
}

// Colours offered as quick buttons in the admin form.
export const COMMON_COLORS = [
  'Black', 'White', 'Off-white', 'Cream', 'Beige', 'Brown', 'Grey', 'Navy blue', 'Royal blue', 'Sky blue',
  'Maroon', 'Pink', 'Peach pink', 'Purple', 'Lavender', 'Green', 'Mint green', 'Olive', 'Yellow',
]

export function skuPrefix(slug: string) {
  return slug.toUpperCase().replace(/[^A-Z0-9]+/g, '-')
}
