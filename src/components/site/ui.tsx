import React from 'react'

export const Arrow = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
)

export const ArrowLeft = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="M20 12H5M11 6l-6 6 6 6" />
  </svg>
)

export const Mark = () => (
  <svg viewBox="0 0 44 44" aria-hidden="true">
    <g fill="currentColor">
      <rect x="15.5" y="1" width="13" height="13" rx="3" />
      <rect x="1" y="15.5" width="13" height="13" rx="3" />
      <rect x="30" y="15.5" width="13" height="13" rx="3" />
      <rect x="15.5" y="30" width="13" height="13" rx="3" />
    </g>
    <rect x="15.5" y="15.5" width="13" height="13" rx="3" fill="#FF7A1A" />
  </svg>
)

/** Découpe un texte en mots animés (classe « sp »), rendu côté serveur pour ne pas toucher au DOM ensuite. */
function words(text: string, start: number) {
  const parts = text.split(/(\s+)/).filter((p) => p.length)
  let i = start
  const nodes = parts.map((p, k) =>
    /^\s+$/.test(p) ? (
      ' '
    ) : (
      <span className="w" key={k}>
        <span className="wi" style={{ ['--i' as string]: i++ }}>
          {p}
        </span>
      </span>
    ),
  )
  return { nodes, next: i }
}

export function Split({
  as: Tag = 'h2',
  text,
  em,
  className = 'h',
  id,
}: {
  as?: 'h1' | 'h2' | 'h3'
  text: string
  em?: string
  className?: string
  id?: string
}) {
  const a = words(text, 0)
  const b = em ? words(em, a.next) : null
  return (
    <Tag className={`${className} sp`} id={id}>
      {a.nodes}
      {b && (
        <>
          {' '}
          <em>{b.nodes}</em>
        </>
      )}
    </Tag>
  )
}

/** Étiquette de rubrique « 01 Bancs d’essai ». */
export const Kick = ({ n, children, big = true, style }: { n?: string; children: React.ReactNode; big?: boolean; style?: React.CSSProperties }) => (
  <p className={`kick ${big && n ? 'big ' : ''}rv`} style={style}>
    {n && <b>{n}</b>}
    {children}
  </p>
)

export const JsonLd = ({ data }: { data: unknown }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
)

export function Img({
  m,
  className,
  sizes = '(max-width: 900px) 100vw, 50vw',
  eager,
}: {
  m: { src: string; alt: string; width?: number; height?: number } | null
  className?: string
  sizes?: string
  eager?: boolean
}) {
  if (!m) return null
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={m.src} alt={m.alt} width={m.width} height={m.height} loading={eager ? 'eager' : 'lazy'} decoding="async" sizes={sizes} />
}

/** En-tête sombre des pages intérieures, dans l'esprit du premier écran. */
export function PageHead({
  kicker,
  title,
  em,
  lead,
  crumbs,
  children,
  className,
}: {
  className?: string
  kicker?: React.ReactNode
  title: string
  em?: string
  lead?: string
  crumbs?: { href?: string; label: string }[]
  children?: React.ReactNode
}) {
  return (
    <header className={className ? `phead ${className}` : 'phead'}>
      {crumbs && crumbs.length > 0 && (
        <nav className="crumbs" aria-label="Fil d’Ariane">
          <ol>
            <li>
              <a href="/">Accueil</a>
            </li>
            {crumbs.map((c) => (
              <li key={c.label}>{c.href ? <a href={c.href}>{c.label}</a> : <span aria-current="page">{c.label}</span>}</li>
            ))}
          </ol>
        </nav>
      )}
      {kicker && <p className="kick">{kicker}</p>}
      <Split as="h1" text={title} em={em} className={`h ptitle${(title + (em ?? '')).length > 42 ? ' long' : ''}`} />
      {lead && <p className="plead rv">{lead}</p>}
      {children}
    </header>
  )
}
