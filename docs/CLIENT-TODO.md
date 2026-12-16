# Client Production Readiness Checklist (`CLIENT-TODO.md`)

All items marked **PLACEHOLDER** in the codebase are temporary development defaults created so the storefront can run end-to-end without copying any real Pakistani brand's logo, layout, or copy. Complete every item below before launching to customers.

---

## 1. Brand Identity, Legal & Storefront Copy (`PLACEHOLDER`)
- **Store Name & Tagline**: Update `"National Garments"` and `"PLACEHOLDER STOREFRONT"` notices in:
  - `components/site-header-client.tsx` (announcement banner + subtitle)
  - `components/site-footer.tsx` (brand description, support phone `+92 300 0000000`, support email `support@nationalgarments.pk`, warehouse address `Gulberg III, Lahore`)
  - `app/layout.tsx` (SEO metadata `title` & `description`)
  - `app/page.tsx` (hero badge, hero paragraph, and trust strip copy)
- **Customer Support & Policies**: Add final Privacy Policy, Return & Size Exchange Policy, and Terms of Service pages linked from `components/site-footer.tsx`.

## 2. Multi-Brand Catalog & Product Media (`PLACEHOLDER`)
- **Partner Fashion Houses**: Replace the 4 fictional placeholder brands (`Zardozi Studio`, `Indus Looms`, `Margalla Tailors`, `Kaghan Knit & Wool`) in `prisma/seed.ts` (and/or via Admin/DB import) with real onboarded brands, verified origin cities, and brand taglines.
- **Product Descriptions & Pricing**: Replace the 12 seeded placeholder garments, SKUs, PKR prices, compare-at prices, fabric details, and care instructions in `prisma/seed.ts`.
- **Product Photography**: Replace the generated `PLACEHOLDER` SVG illustrations in `public/images/products/*.svg` with real high-resolution product photos (recommended 5:6 portrait ratio, WebP/JPEG).
- **Promo Codes**: Replace or deactivate dev promo codes (`WELCOME10`, `EID500`) in the `PromoCode` table (`prisma/seed.ts`).

## 3. Authentication & Seeded Accounts (`PLACEHOLDER`)
- **Remove Demo Credentials Box**: Remove the `PLACEHOLDER Demo Accounts (Dev Only)` box in `components/login-form.tsx` before deploying to production.
- **Rotate Seeded Passwords & Admin User**: Change or remove the seeded accounts (`admin@nationalgarments.pk`, `ayesha@example.pk`) in `prisma/seed.ts` and rotate `AUTH_SECRET` in `.env` (generate with `openssl rand -base64 32`).
- **Optional SMS / WhatsApp OTP**: Add SMS OTP verification for COD orders if high-value COD confirmation is required.

## 4. Payments & Gateway Integration (`/lib/payments`)
> **Security invariant**: Never collect or store raw card numbers, CVVs, or expiry dates in this application or its database. All online payments must go through a hosted redirect/tokenization adapter in `/lib/payments`.

- **JazzCash (`lib/payments/jazzcash-mock.ts`)**: Replace `JazzCashPlaceholderAdapter` with live JazzCash Merchant API initiation + HMAC integrity-salt webhook verification (`JAZZCASH_MERCHANT_ID`, `JAZZCASH_PASSWORD`, `JAZZCASH_INTEGRITY_SALT`).
- **Easypaisa (`lib/payments/easypaisa-mock.ts`)**: Replace `EasypaisaPlaceholderAdapter` with live Easypaisa OpenAPI / Hosted Checkout integration (`EASYPAISA_STORE_ID`, secret keys).
- **Hosted Card Gateway (`lib/payments/card-gateway-mock.ts`)**: Replace `HostedCardGatewayPlaceholderAdapter` with your chosen PCI-compliant Pakistani gateway (e.g., PayFast Pakistan, Safepay, or Alfa Payment Gateway) using hosted redirect + signed webhook callback.
- **Remove Sandbox Confirm Endpoint**: Disable or guard `app/api/payments/sandbox-confirm/route.ts` and `app/checkout/hosted-payment/[orderNumber]/page.tsx` once live gateway webhooks are connected (`PAYMENT_MODE="production"`).

## 5. Shipping, Courier & Database Migration (SQLite -> PostgreSQL)
- **Database Switch**:
  1. Set `DATABASE_URL` to your managed PostgreSQL connection string.
  2. Use `prisma/schema.postgresql.prisma` (or set `provider = "postgresql"` in `prisma/schema.prisma`).
  3. Run `npx prisma generate --schema=prisma/schema.postgresql.prisma` and `npx prisma migrate deploy --schema=prisma/schema.postgresql.prisma`.
- **Shipping Zones & COD Rules**: Verify city tiers, free-shipping threshold (`FREE_SHIPPING_THRESHOLD_PKR = 5000`), and COD fee rules (`COD_WAIVER_THRESHOLD_PKR = 2500`, `COD_HANDLING_FEE_PKR = 50`) in `lib/pakistan.ts` and `lib/pricing.ts`.
- **Courier Integration (TCS / Leopards / Trax / PostEx)**: Wire booking & tracking webhook hooks when an admin transitions an order from `CONFIRMED` to `DISPATCHED`.
