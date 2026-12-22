// Section heading from the website prompt: a small label with a short gold
// line above it, then a two-line headline whose second line is in gold.
// Each line sits in a clipped wrapper so MotionRoot can make it rise.
export function SectionHeading({
  id,
  label,
  lines,
  tone = 'light',
  align = 'left',
  as: Tag = 'h2',
}: {
  id?: string
  label: string
  lines: [string, string?]
  tone?: 'light' | 'dark'
  align?: 'left' | 'center'
  as?: 'h1' | 'h2'
}) {
  const dark = tone === 'dark'
  return (
    <div className={align === 'center' ? 'text-center' : ''}>
      <p
        className={`flex items-center gap-3 text-sm tracking-[0.08em] ${align === 'center' ? 'justify-center' : ''} ${
          dark ? 'text-gold-soft' : 'text-[#8A6D2C]'
        }`}
      >
        <span data-reveal="line" aria-hidden="true" className="inline-block h-px w-10 bg-gold" />
        {label}
      </p>
      <Tag
        id={id}
        data-reveal="rise"
        className={`mt-4 font-display text-[2.2rem] leading-[1.08] sm:text-5xl lg:text-[3.4rem] ${dark ? 'text-white' : 'text-stone-950'}`}
      >
        <span className="block overflow-hidden pb-1">
          <span data-line className="block">
            {lines[0]}
          </span>
        </span>
        {lines[1] && (
          <span className="block overflow-hidden pb-1">
            <span data-line className={`block ${dark ? 'text-gold' : 'text-[#8A6D2C]'}`}>
              {lines[1]}
            </span>
          </span>
        )}
      </Tag>
    </div>
  )
}
