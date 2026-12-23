'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Camera, Check, Loader2, Plus, RotateCcw, Star, Trash2, X } from 'lucide-react'
import {
  BOYS_SIZE_PRICES,
  COMMON_COLORS,
  GIRLS_SIZE_PRICES,
  SALE_DISCOUNT_PKR,
  colorHexFor,
} from '@/lib/product-options'
import { shrinkPhoto } from '@/lib/shrink-photo'
import type { AdminProductInput } from '@/lib/validators'
import { ProductImage } from '@/components/product-image'

type Section = 'girls' | 'boys'

export interface EditableProduct {
  id: string
  slug: string
  section: Section
  title: string
  description: string
  fabric: string
  careInstructions: string
  discountPkr: number
  isActive: boolean
  isFeatured: boolean
  canDelete: boolean
  photos: string[]
  variants: { id: string; size: string; colorName: string; colorHex: string; stock: number; pricePkr: number }[]
}

interface PhotoItem {
  key: string
  url: string | null // set once the photo is saved
  preview: string
  file?: File
  state: 'saving' | 'ready' | 'failed'
}

interface ColorItem {
  key: string
  name: string
  hex: string
}

interface SizeItem {
  size: string
  price: string
}

const MAX_PHOTOS = 10
const SIZE_PRICES: Record<Section, Record<string, number>> = { girls: GIRLS_SIZE_PRICES, boys: BOYS_SIZE_PRICES }
const DEFAULT_STOCK = '10'

const fieldClass =
  'rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-950 focus:border-[#0F4C3A] focus:outline-none focus:ring-2 focus:ring-[#0F4C3A]/30'
const inputClass = `mt-1.5 w-full ${fieldClass}`

function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
}

function digits(value: string) {
  return value.replace(/\D/g, '').slice(0, 7)
}

function bySize(a: SizeItem, b: SizeItem) {
  return Number(a.size) - Number(b.size) || a.size.localeCompare(b.size)
}

const cell = (colorKey: string, size: string) => `${colorKey}|${size}`

// Tries again when the connection drops or the server is busy. Sending the same
// photo or item twice is safe: both carry an id made on the phone.
async function send(url: string, makeInit: () => RequestInit): Promise<Record<string, unknown>> {
  let message = 'No connection. Internet check karein aur dobara koshish karein.'
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 1200 * attempt))
    try {
      const res = await fetch(url, makeInit())
      const data = (await res.json().catch(() => null)) as Record<string, unknown> | null
      if (res.ok && data) return data
      message = typeof data?.error === 'string' ? data.error : 'The website is busy. Please try again.'
      if (res.status < 500) break
    } catch {
      // Network problem: try again.
    }
  }
  throw new Error(message)
}

function initialColors(product?: EditableProduct): ColorItem[] {
  const seen = new Map<string, ColorItem>()
  for (const v of product?.variants ?? []) {
    if (!seen.has(v.colorName)) seen.set(v.colorName, { key: newId(), name: v.colorName, hex: v.colorHex })
  }
  return [...seen.values()]
}

function initialSizes(product?: EditableProduct): SizeItem[] {
  const seen = new Map<string, SizeItem>()
  for (const v of product?.variants ?? []) {
    if (!seen.has(v.size)) seen.set(v.size, { size: v.size, price: String(v.pricePkr) })
  }
  return [...seen.values()].sort(bySize)
}

export function ProductForm({ product }: { product?: EditableProduct }) {
  const router = useRouter()
  const fileInput = useRef<HTMLInputElement>(null)
  const [itemId] = useState(() => product?.id ?? newId())

  const [photos, setPhotos] = useState<PhotoItem[]>(() =>
    (product?.photos ?? []).map((url) => ({ key: url, url, preview: url, state: 'ready' }))
  )
  const [section, setSection] = useState<Section | null>(product?.section ?? null)
  const [title, setTitle] = useState(product?.title ?? '')
  const [colors, setColors] = useState<ColorItem[]>(() => initialColors(product))
  const [customColor, setCustomColor] = useState('')
  const [customHex, setCustomHex] = useState('#c8a250')
  const [sizes, setSizes] = useState<SizeItem[]>(() => initialSizes(product))
  const [customSize, setCustomSize] = useState('')
  const [discount, setDiscount] = useState(String(product?.discountPkr ?? SALE_DISCOUNT_PKR))
  const [stockForAll, setStockForAll] = useState(DEFAULT_STOCK)
  // Counts per colour and size. A missing entry means "same as stockForAll".
  const [stock, setStock] = useState<Record<string, string>>(() => {
    const start: Record<string, string> = {}
    if (!product) return start
    for (const c of colors) {
      for (const s of sizes) {
        const v = product.variants.find((x) => x.colorName === c.name && x.size === s.size)
        start[cell(c.key, s.size)] = v ? String(v.stock) : '' // empty = not made in this size
      }
    }
    return start
  })
  // The saved variant behind each colour and size, so a renamed colour keeps its history.
  const [saved] = useState(() => {
    const map = new Map<string, { id: string; stock: number }>()
    for (const c of colors) {
      for (const v of product?.variants ?? []) {
        if (v.colorName === c.name) map.set(cell(c.key, v.size), { id: v.id, stock: v.stock })
      }
    }
    return map
  })
  const [showStockTable, setShowStockTable] = useState(Boolean(product))
  const [description, setDescription] = useState(product?.description ?? '')
  const [fabric, setFabric] = useState(product?.fabric ?? '')
  const [care, setCare] = useState(product?.careInstructions ?? '')
  const [isActive, setIsActive] = useState(product?.isActive ?? true)
  const [isFeatured, setIsFeatured] = useState(product?.isFeatured ?? false)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<{ slug: string; visible: boolean } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const errorRef = useRef<HTMLParagraphElement>(null)

  const uploading = photos.some((p) => p.state === 'saving')

  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [error])

  // ---- photos ----
  async function upload(key: string, file: File) {
    const update = (change: Partial<PhotoItem>) =>
      setPhotos((prev) => prev.map((p) => (p.key === key ? { ...p, ...change } : p)))
    update({ state: 'saving' })
    try {
      const shrunk = await shrinkPhoto(file)
      await send('/api/admin/photos', () => {
        const form = new FormData()
        form.set('id', key)
        form.set('full', shrunk.full, 'full.jpg')
        form.set('small', shrunk.small, 'small.jpg')
        return { method: 'POST', body: form }
      })
      update({ state: 'ready', url: `/photos/${key}-${shrunk.width}x${shrunk.height}`, file: undefined })
    } catch {
      update({ state: 'failed' })
    }
  }

  async function addFiles(list: FileList | null) {
    if (!list) return
    setError(null)
    const files = Array.from(list)
    const room = MAX_PHOTOS - photos.length
    if (files.length > room) setError(`Ek item mein ${MAX_PHOTOS} photos tak aa sakti hain.`)
    const added = files.slice(0, room).map((file) => ({
      key: newId(),
      url: null,
      preview: URL.createObjectURL(file),
      file,
      state: 'saving' as const,
    }))
    setPhotos((prev) => [...prev, ...added])
    // One at a time: a phone can run out of memory with many large photos.
    for (const p of added) await upload(p.key, p.file)
  }

  function makeMain(key: string) {
    setPhotos((prev) => [...prev.filter((p) => p.key === key), ...prev.filter((p) => p.key !== key)])
  }

  // ---- colours and sizes ----
  function addColor(name: string, hex: string) {
    const clean = name.trim()
    if (!clean || colors.some((c) => c.name.toLowerCase() === clean.toLowerCase())) return
    setColors((prev) => [...prev, { key: newId(), name: clean, hex }])
  }

  function toggleCommonColor(name: string) {
    if (colors.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      setColors((prev) => prev.filter((c) => c.name.toLowerCase() !== name.toLowerCase()))
    } else {
      addColor(name, colorHexFor(name))
    }
  }

  function chooseSection(next: Section) {
    if (next === section) return
    setSection(next)
    // Fill in the usual prices of the new section.
    setSizes((prev) =>
      prev.map((s) => ({ ...s, price: SIZE_PRICES[next][s.size] ? String(SIZE_PRICES[next][s.size]) : s.price }))
    )
  }

  function toggleSize(size: string) {
    setSizes((prev) =>
      prev.some((s) => s.size === size)
        ? prev.filter((s) => s.size !== size)
        : [...prev, { size, price: section ? String(SIZE_PRICES[section][size] ?? '') : '' }].sort(bySize)
    )
  }

  // Sizes added on the edit page start with the "stock for all" number too.
  const stockValue = (colorKey: string, size: string) => stock[cell(colorKey, size)] ?? stockForAll

  // ---- save ----
  function findProblem(): string | null {
    if (photos.length === 0) return 'Kam az kam ek photo daalein.'
    if (uploading) return 'Photos abhi save ho rahi hain, thora intezar karein.'
    if (photos.some((p) => p.state === 'failed')) return 'Ek photo save nahi hui. Us par "Dobara" dabayein ya usay hata dein.'
    if (!section) return 'Girls ya Boys chunein.'
    if (title.trim().length < 2) return 'Item ka naam likhein.'
    if (colors.length === 0) return 'Kam az kam ek colour chunein.'
    if (colors.some((c) => !c.name.trim())) return 'Har colour ka naam likhein.'
    if (sizes.length === 0) return 'Kam az kam ek size chunein.'
    if (sizes.some((s) => !Number(s.price))) return 'Har size ki price likhein.'
    if (colors.every((c) => sizes.every((s) => stockValue(c.key, s.size) === ''))) {
      return 'Stock likhein: kitne piece hain.'
    }
    return null
  }

  async function save() {
    const problem = findProblem()
    if (problem || !section) {
      setError(problem)
      return
    }
    const variants: AdminProductInput['variants'] = colors.flatMap((c) =>
      sizes.flatMap((s) => {
        const value = stockValue(c.key, s.size)
        if (value === '') return []
        const old = saved.get(cell(c.key, s.size))
        const count = Math.min(9999, Number(value))
        return [
          {
            id: old?.id,
            colorName: c.name.trim(),
            colorHex: c.hex,
            size: s.size,
            pricePkr: Number(s.price),
            stock: old && old.stock === count ? null : count,
          },
        ]
      })
    )
    const input: AdminProductInput = {
      section,
      title: title.trim(),
      description: description.trim(),
      fabric: fabric.trim(),
      careInstructions: care.trim(),
      discountPkr: Number(discount) || 0,
      isActive,
      isFeatured,
      photos: photos.map((p) => p.url!),
      variants,
    }

    setSaving(true)
    setError(null)
    try {
      const data = await send(product ? `/api/admin/products/${product.id}` : '/api/admin/products', () => ({
        method: product ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product ? input : { ...input, id: itemId }),
      }))
      setDone({ slug: (data.product as { slug: string }).slug, visible: isActive })
      window.scrollTo({ top: 0 })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The item could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    setSaving(true)
    setError(null)
    try {
      await send(`/api/admin/products/${itemId}`, () => ({ method: 'DELETE' }))
      router.push('/admin?tab=items')
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The item could not be deleted.')
      setSaving(false)
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-[#0F4C3A]">
          <Check className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-serif text-3xl text-stone-950">Item saved</h1>
        <p className="mt-2 text-base text-stone-700">
          {done.visible ? 'Ye item ab website par nazar aa raha hai.' : 'Item save ho gaya, lekin abhi website par chhupa hua hai.'}
        </p>
        <div className="mt-7 grid gap-3">
          {/* Plain links: they load a fresh, empty form or the newest version of the page. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/admin/products/new" className="rounded-xl bg-[#0F4C3A] px-5 py-3.5 text-base font-semibold text-white">
            Add another item
          </a>
          {done.visible && (
            <a href={`/products/${done.slug}`} className="rounded-xl border border-stone-300 bg-white px-5 py-3.5 text-base font-semibold text-stone-900">
              See it on the website
            </a>
          )}
          <a href="/admin?tab=items" className="rounded-xl border border-stone-300 bg-white px-5 py-3.5 text-base font-semibold text-stone-900">
            Back to all items
          </a>
        </div>
      </div>
    )
  }

  const sizeChoices = [
    ...new Set([...Object.keys(SIZE_PRICES[section ?? 'boys']), ...sizes.map((s) => s.size)]),
  ].sort((a, b) => Number(a) - Number(b) || a.localeCompare(b))
  const extraColors = colors.filter((c) => !COMMON_COLORS.some((n) => n.toLowerCase() === c.name.toLowerCase()))

  return (
    // Any new tap or typing clears the last error; Save sets it again if needed.
    <div
      className="mx-auto max-w-2xl px-4 pb-10 pt-6 sm:px-6"
      onClickCapture={() => setError(null)}
      onChangeCapture={() => setError(null)}
    >
      <Link href="/admin?tab=items" className="inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-[#0F4C3A]">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All items
      </Link>
      <h1 className="mt-1 font-serif text-3xl text-stone-950">{product ? 'Edit item' : 'Add item'}</h1>

      <div className="mt-6 space-y-5">
        <Card title="Photos" hint="Pehli photo shop mein sab se pehle nazar aati hai.">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {photos.map((p, i) => (
              <div key={p.key} className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                <div className="relative aspect-[3/4]">
                  {p.preview.startsWith('blob:') ? (
                    // eslint-disable-next-line @next/next/no-img-element -- a photo that is still on the phone
                    <img src={p.preview} alt={`Photo ${i + 1}`} className="h-full w-full object-contain" />
                  ) : (
                    <ProductImage src={p.preview} alt={`Photo ${i + 1}`} fill sizes="160px" className="object-contain" />
                  )}
                  {p.state === 'saving' && (
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-white/75 text-xs font-semibold text-stone-800">
                      <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                      Saving
                    </span>
                  )}
                  {p.state === 'failed' && (
                    <button
                      type="button"
                      onClick={() => p.file && upload(p.key, p.file)}
                      className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-rose-50/90 text-xs font-bold text-rose-800"
                    >
                      <RotateCcw className="h-6 w-6" aria-hidden="true" />
                      Dobara
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() => setPhotos((prev) => prev.filter((x) => x.key !== p.key))}
                  className="absolute right-1 top-1 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-stone-900 shadow"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
                {i === 0 ? (
                  <p className="bg-[#0F4C3A] py-2 text-center text-xs font-semibold text-white">Main photo</p>
                ) : (
                  <button type="button" onClick={() => makeMain(p.key)} className="w-full py-2 text-center text-xs font-semibold text-[#0F4C3A]">
                    Make main
                  </button>
                )}
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#0F4C3A]/50 bg-emerald-50/50 text-sm font-semibold text-[#0F4C3A]"
              >
                <Camera className="h-7 w-7" aria-hidden="true" />
                Add photos
              </button>
            )}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            data-testid="photo-input"
            onChange={(e) => {
              void addFiles(e.target.files)
              e.target.value = ''
            }}
          />
        </Card>

        <Card title="Section">
          <div className="grid grid-cols-2 gap-3">
            {(['girls', 'boys'] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={section === s}
                onClick={() => chooseSection(s)}
                className={`rounded-xl border px-4 py-3.5 text-base font-semibold ${
                  section === s ? 'border-[#0F4C3A] bg-[#0F4C3A] text-white' : 'border-stone-300 bg-white text-stone-900'
                }`}
              >
                {s === 'girls' ? 'Girls' : 'Boys'}
              </button>
            ))}
          </div>
          <label className="mt-5 block text-sm font-semibold text-stone-900">
            Item name
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              placeholder="Embroidered Waistcoat Set"
              className={inputClass}
            />
          </label>
        </Card>

        <Card title="Colours" hint="Main photo wala colour sab se pehle tap karein, phir baqi colours.">
          <div className="flex flex-wrap gap-2">
            {COMMON_COLORS.map((name) => {
              const on = colors.some((c) => c.name.toLowerCase() === name.toLowerCase())
              return (
                <Chip key={name} on={on} onClick={() => toggleCommonColor(name)}>
                  <Swatch hex={colorHexFor(name)} />
                  {name}
                </Chip>
              )
            })}
          </div>

          {extraColors.length > 0 && (
            <ul className="mt-4 space-y-2">
              {extraColors.map((c) => (
                <li key={c.key} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={c.hex}
                    aria-label={`Shade of ${c.name}`}
                    onChange={(e) => setColors((prev) => prev.map((x) => (x.key === c.key ? { ...x, hex: e.target.value } : x)))}
                    className="h-11 w-12 shrink-0 rounded-lg border border-stone-300 bg-white p-1"
                  />
                  <span className="flex-1 text-base text-stone-950">{c.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${c.name}`}
                    onClick={() => setColors((prev) => prev.filter((x) => x.key !== c.key))}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-stone-700"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-5 text-sm font-semibold text-stone-900">Another colour</p>
          <div className="mt-1.5 flex gap-2">
            <input
              type="color"
              value={customHex}
              onChange={(e) => setCustomHex(e.target.value)}
              aria-label="Shade of the new colour"
              className="h-[50px] w-14 shrink-0 rounded-xl border border-stone-300 bg-white p-1"
            />
            <input
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              maxLength={40}
              placeholder="Rust"
              aria-label="Name of the new colour"
              className={`min-w-0 flex-1 ${fieldClass}`}
            />
            <AddButton
              label="Add colour"
              onClick={() => {
                addColor(customColor, customHex)
                setCustomColor('')
              }}
            />
          </div>
        </Card>

        <Card title="Sizes and prices" hint={section ? 'Price khud aa jati hai, aap badal sakte hain.' : 'Pehle upar Girls ya Boys chunein.'}>
          <div className="flex flex-wrap gap-2">
            {sizeChoices.map((size) => (
              <Chip key={size} on={sizes.some((s) => s.size === size)} onClick={() => toggleSize(size)}>
                {size}
              </Chip>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={customSize}
              onChange={(e) => setCustomSize(e.target.value)}
              maxLength={12}
              placeholder="Another size"
              aria-label="Another size"
              className={`min-w-0 flex-1 ${fieldClass}`}
            />
            <AddButton
              label="Add size"
              onClick={() => {
                const size = customSize.trim()
                if (size && !sizes.some((s) => s.size.toLowerCase() === size.toLowerCase())) toggleSize(size)
                setCustomSize('')
              }}
            />
          </div>

          {sizes.length > 0 && (
            <ul className="mt-5 divide-y divide-stone-100 border-y border-stone-100">
              {sizes.map((s) => (
                <li key={s.size} className="flex items-center justify-between gap-3 py-2">
                  <span className="text-base font-semibold text-stone-950">Size {s.size}</span>
                  <span className="flex items-center gap-2 text-base text-stone-700">
                    Rs.
                    <input
                      inputMode="numeric"
                      value={s.price}
                      aria-label={`Price for size ${s.size}`}
                      onChange={(e) => {
                        const price = digits(e.target.value)
                        setSizes((prev) => prev.map((x) => (x.size === s.size ? { ...x, price } : x)))
                      }}
                      className={`w-28 text-right ${fieldClass}`}
                    />
                  </span>
                </li>
              ))}
            </ul>
          )}

          <label className="mt-5 block text-sm font-semibold text-stone-900">
            Crossed-out price is higher by (Rs.)
            <input inputMode="numeric" value={discount} onChange={(e) => setDiscount(digits(e.target.value))} className={inputClass} />
            <span className="mt-1 block text-sm font-normal text-stone-600">
              Kati hui purani price itni zyada dikhegi. 0 likhein to nahi dikhegi.
            </span>
          </label>
        </Card>

        <Card title="Stock" hint="Kitne piece maujood hain. Order aane par ye khud kam hota hai.">
          {!showStockTable ? (
            <>
              <label className="block text-sm font-semibold text-stone-900">
                Pieces of every size and colour
                <input
                  inputMode="numeric"
                  value={stockForAll}
                  onChange={(e) => setStockForAll(digits(e.target.value).slice(0, 4))}
                  className={inputClass}
                />
              </label>
              <button type="button" onClick={() => setShowStockTable(true)} className="mt-3 py-2 text-sm font-semibold text-[#0F4C3A] underline">
                Har size ka alag stock likhein
              </button>
            </>
          ) : colors.length === 0 || sizes.length === 0 ? (
            <p className="text-sm text-stone-600">Pehle colour aur size chunein.</p>
          ) : (
            <div className="space-y-5">
              {colors.map((c) => (
                <div key={c.key}>
                  <p className="flex items-center gap-2 text-base font-semibold text-stone-950">
                    <Swatch hex={c.hex} />
                    {c.name}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {sizes.map((s) => (
                      <label key={s.size} className="text-sm text-stone-700">
                        Size {s.size}
                        <input
                          inputMode="numeric"
                          value={stockValue(c.key, s.size)}
                          aria-label={`Stock of ${c.name}, size ${s.size}`}
                          onChange={(e) => {
                            const value = digits(e.target.value).slice(0, 4)
                            setStock((prev) => ({ ...prev, [cell(c.key, s.size)]: value }))
                          }}
                          className={`mt-1 w-full text-center ${fieldClass}`}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-sm text-stone-600">0 = sold out. Khali = is size mein nahi banta.</p>
            </div>
          )}
        </Card>

        <Card title="Details" hint="Ye likhna zaroori nahi.">
          <label className="block text-sm font-semibold text-stone-900">
            Description
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={1000} className={inputClass} />
          </label>
          <label className="mt-4 block text-sm font-semibold text-stone-900">
            Fabric
            <input value={fabric} onChange={(e) => setFabric(e.target.value)} maxLength={100} className={inputClass} />
          </label>
          <label className="mt-4 block text-sm font-semibold text-stone-900">
            Washing
            <input value={care} onChange={(e) => setCare(e.target.value)} maxLength={200} className={inputClass} />
          </label>
        </Card>

        <Card title="On the website">
          <Toggle checked={isActive} onChange={setIsActive} label="Show in shop" hint="Band karein to item chhup jata hai." />
          <Toggle checked={isFeatured} onChange={setIsFeatured} label="Featured outfit" hint="Homepage par aage dikhane ke liye." icon />
        </Card>

        {error && (
          <p ref={errorRef} role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-base font-medium text-rose-900">
            {error}
          </p>
        )}

        {/* Room on the right for the WhatsApp button. */}
        <div className="sticky bottom-0 z-30 -mx-4 border-t border-stone-200 bg-[#FBF8F1]/95 py-3 pl-4 pr-24 backdrop-blur sm:mx-0 sm:pr-44">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F4C3A] px-5 py-3.5 text-base font-semibold text-white hover:bg-[#0B3A2C] disabled:opacity-60"
          >
            {saving && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
            {saving ? 'Saving' : product ? 'Save changes' : 'Save item'}
          </button>
        </div>

        {product?.canDelete && (
          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            {confirmDelete ? (
              <>
                <p className="text-base font-semibold text-stone-950">Delete this item? Ye wapas nahi aayega.</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <button type="button" onClick={remove} disabled={saving} className="rounded-xl bg-rose-700 px-4 py-3 text-base font-semibold text-white disabled:opacity-60">
                    Delete
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-xl border border-stone-300 px-4 py-3 text-base font-semibold text-stone-900">
                    Keep it
                  </button>
                </div>
              </>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-2 py-1 text-base font-semibold text-rose-800">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
                Delete item
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5">
      <h2 className="font-serif text-xl text-stone-950">{title}</h2>
      {hint && <p className="mt-0.5 text-sm text-stone-600">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-11 min-w-12 items-center justify-center gap-2 rounded-full border px-4 text-base ${
        on ? 'border-[#0F4C3A] bg-[#0F4C3A] font-semibold text-white' : 'border-stone-300 bg-white text-stone-900'
      }`}
    >
      {children}
    </button>
  )
}

function Swatch({ hex }: { hex: string }) {
  return <span aria-hidden="true" className="h-5 w-5 shrink-0 rounded-full border border-black/20" style={{ backgroundColor: hex }} />
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="inline-flex w-14 shrink-0 items-center justify-center rounded-xl bg-[#0F4C3A] text-white">
      <Plus className="h-6 w-6" aria-hidden="true" />
    </button>
  )
}

function Toggle({ checked, onChange, label, hint, icon }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint: string; icon?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2.5">
      <span>
        <span className="flex items-center gap-1.5 text-base font-semibold text-stone-950">
          {icon && <Star className="h-4 w-4 text-amber-700" aria-hidden="true" />}
          {label}
        </span>
        <span className="block text-sm text-stone-600">{hint}</span>
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-7 w-7 shrink-0 accent-[#0F4C3A]" />
    </label>
  )
}
