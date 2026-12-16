export const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Islamabad Capital Territory',
  'Balochistan',
  'Gilgit-Baltistan',
  'Azad Jammu & Kashmir',
] as const

export const OTHER_CITY = 'Other City / Town'

// Main cities in each province. Customers in a smaller town pick "Other City / Town"
// and type it in.
export const CITIES_BY_PROVINCE: Record<string, readonly string[]> = {
  Punjab: [
    'Lahore', 'Faisalabad', 'Rawalpindi', 'Multan', 'Gujranwala', 'Sialkot', 'Bahawalpur',
    'Sargodha', 'Sheikhupura', 'Gujrat', 'Sahiwal', 'Jhang', 'Rahim Yar Khan',
    'Dera Ghazi Khan', 'Okara', 'Kasur',
  ],
  Sindh: ['Karachi', 'Hyderabad', 'Sukkur', 'Larkana', 'Nawabshah', 'Mirpur Khas', 'Jacobabad', 'Thatta'],
  'Khyber Pakhtunkhwa': [
    'Peshawar', 'Abbottabad', 'Mardan', 'Swat', 'Kohat', 'Dera Ismail Khan',
    'Mansehra', 'Nowshera', 'Bannu',
  ],
  'Islamabad Capital Territory': ['Islamabad'],
  Balochistan: ['Quetta', 'Gwadar', 'Turbat', 'Khuzdar', 'Sibi', 'Chaman'],
  'Gilgit-Baltistan': ['Gilgit', 'Skardu', 'Hunza'],
  'Azad Jammu & Kashmir': ['Muzaffarabad', 'Mirpur', 'Kotli', 'Rawalakot', 'Bagh'],
}

/** The City dropdown for one province: its cities plus "Other City / Town". */
export function citiesForProvince(province: string): string[] {
  return [...(CITIES_BY_PROVINCE[province] ?? []), OTHER_CITY]
}

export const PAKISTAN_CITY_OPTIONS = [
  ...new Set(Object.values(CITIES_BY_PROVINCE).flat()),
  OTHER_CITY,
] as readonly string[]

const TIER_1_HUBS = new Set(['karachi', 'lahore', 'islamabad', 'rawalpindi'])
const TIER_2_CITIES = new Set([
  'faisalabad',
  'multan',
  'peshawar',
  'quetta',
  'sialkot',
  'gujranwala',
  'hyderabad',
  'abbottabad',
  'bahawalpur',
  'sargodha',
  'sukkur',
  'mardan',
])

export function getBaseShippingFeePkr(city: string, province: string): number {
  const normalizedCity = city.trim().toLowerCase()
  const normalizedProvince = province.trim().toLowerCase()

  if (TIER_1_HUBS.has(normalizedCity)) {
    return 200
  }
  if (TIER_2_CITIES.has(normalizedCity)) {
    return 250
  }
  if (
    normalizedProvince.includes('gilgit') ||
    normalizedProvince.includes('azad') ||
    normalizedProvince.includes('balochistan')
  ) {
    return 350
  }
  return 300
}

export function normalizePakistanPhone(raw: string): string {
  const digits = raw.replace(/[\s\-()]/g, '')
  if (/^\+923\d{9}$/.test(digits)) {
    return digits
  }
  if (/^923\d{9}$/.test(digits)) {
    return `+${digits}`
  }
  if (/^03\d{9}$/.test(digits)) {
    return `+92${digits.slice(1)}`
  }
  return raw.trim()
}

export function isValidPakistanPhone(raw: string): boolean {
  const normalized = normalizePakistanPhone(raw)
  return /^\+923\d{9}$/.test(normalized)
}

export function phoneTail4(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  return digits.slice(-4)
}
