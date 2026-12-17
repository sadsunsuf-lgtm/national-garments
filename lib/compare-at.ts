// The crossed-out "was" price for one size. The product stores the "was" price
// of its lowest price; every size has the same discount amount.
export function compareAtFor(
  pricePkr: number,
  product: { pricePkr: number; compareAtPkr: number | null }
): number | null {
  if (!product.compareAtPkr || product.compareAtPkr <= product.pricePkr) return null
  return pricePkr + (product.compareAtPkr - product.pricePkr)
}
