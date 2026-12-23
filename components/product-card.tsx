import { ProductImage } from "@/components/product-image";
import Link from "next/link";
import { formatPkr, parseImagesJson } from "@/lib/format";
import { compareAtFor } from "@/lib/compare-at";
import { QuickViewButton } from "./quick-view";

export interface ProductCardData {
  id: string;
  slug: string;
  title: string;
  fabric: string;
  pieceCount: string;
  pricePkr: number;
  compareAtPkr: number | null;
  isPlaceholder: boolean;
  imagesJson: string;
  brand: {
    name: string;
    slug: string;
  };
  category: {
    name: string;
    slug: string;
  };
  variants: {
    id: string;
    size: string;
    stock: number;
    priceOverridePkr?: number | null;
    colorName?: string;
    colorHex?: string;
  }[];
}

function sizeRangeLabel(sizes: string[]) {
  if (sizes.length === 0) return "";
  if (sizes.length === 1) return `Size ${sizes[0]}`;
  const numeric = sizes.every((s) => /^\d+$/.test(s));
  if (numeric) {
    const nums = sizes.map(Number).sort((a, b) => a - b);
    const isRun = nums.every((n, i) => i === 0 || n - nums[i - 1] === 2);
    if (isRun) return `Sizes ${nums[0]}\u2013${nums[nums.length - 1]}`;
    return `Sizes ${nums.join(", ")}`;
  }
  return `Sizes ${sizes.join(", ")}`;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const images = parseImagesJson(product.imagesJson);
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const sizes = Array.from(new Set(product.variants.map((v) => v.size)));
  const prices = product.variants.map(
    (v) => v.priceOverridePkr ?? product.pricePkr,
  );
  const minPrice = prices.length ? Math.min(...prices) : product.pricePkr;
  const maxPrice = prices.length ? Math.max(...prices) : product.pricePkr;
  const minCompareAt = compareAtFor(minPrice, product);

  return (
    <article className="group flex flex-col">
      <div className="relative">
        <Link
          href={`/products/${product.slug}`}
          className="relative block aspect-[3/4] overflow-hidden rounded-2xl bg-white ring-1 ring-[#E9E2D2] transition group-hover:ring-gold"
        >
          <ProductImage
            src={images[0]}
            alt={product.title}
            width={360}
            height={480}
            sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]"
          />
          {minCompareAt && totalStock > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
              Sale
            </span>
          )}
          {totalStock === 0 && (
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-night px-2 py-0.5 text-[11px] font-bold text-white">
              Sold Out
            </span>
          )}
        </Link>
        {totalStock > 0 && product.variants.every((v) => v.colorName) && (
          <QuickViewButton
            product={{
              id: product.id,
              slug: product.slug,
              title: product.title,
              pricePkr: product.pricePkr,
              compareAtPkr: product.compareAtPkr,
              images,
              brandName: product.brand.name,
              variants: product.variants.map((v) => ({
                id: v.id,
                size: v.size,
                colorName: v.colorName ?? "",
                colorHex: v.colorHex ?? "#cccccc",
                stock: v.stock,
                priceOverridePkr: v.priceOverridePkr ?? null,
              })),
            }}
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 px-1 pt-4 text-center">
        <Link href={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 text-[15px] font-medium leading-snug text-stone-950 group-hover:text-emerald-brand">
            {product.title}
          </h3>
        </Link>
        {sizes.length > 0 && (
          <p className="text-xs text-stone-600">{sizeRangeLabel(sizes)}</p>
        )}
        <p className="mt-auto pt-1 font-display text-lg text-emerald-brand">
          {minCompareAt && (
            <span className="mr-1.5 font-sans text-sm text-stone-500 line-through">
              {formatPkr(minCompareAt)}
            </span>
          )}
          {minPrice === maxPrice
            ? formatPkr(minPrice)
            : `From ${formatPkr(minPrice)}`}
        </p>
      </div>
    </article>
  );
}
