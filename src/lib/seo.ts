import type { Metadata } from 'next'
import { mediaSrc, siteUrl } from './payload'

type SeoDoc = { meta?: { title?: string | null; description?: string | null; image?: unknown } | null }

const SUFFIX = ' | IA en santé'

/** Description coupée proprement à 158 caractères : à la fin d'une phrase si possible, sinon à un mot. */
export function clip(text?: string | null, max = 158) {
  const t = text?.replace(/\s+/g, ' ').trim()
  if (!t || t.length <= max) return t || undefined
  const cut = t.slice(0, max)
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf(' ? '), cut.lastIndexOf(' ! '))
  if (end >= 90) return cut.slice(0, end + (cut[end] === '.' ? 1 : 2)).trim()
  return `${cut.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,;:]+$/, '')}…`
}

/** Google affiche environ 60 caractères : le nom du site saute quand le titre est déjà long. */
const tabTitle = (t: string) => (t.length + SUFFIX.length > 65 ? { absolute: t } : t)

export const ROBOTS = { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } as const

/** Métadonnées d'une page : titre, description, canonique, partage. */
export function pageMeta(opts: {
  title: string
  /** Titre court pour l'onglet et Google, quand le titre visible est long. */
  short?: string
  description?: string | null
  path: string
  doc?: SeoDoc | null
  image?: unknown
  type?: 'website' | 'article'
  publishedTime?: string | null
  noindex?: boolean
}): Metadata {
  const own = opts.doc?.meta?.title?.replace(/\s*\|\s*IA en santé\s*$/, '')
  const title = own || opts.title
  const description = clip(opts.doc?.meta?.description || opts.description)
  const img = mediaSrc(opts.doc?.meta?.image ?? opts.image, 'og')
  const url = `${siteUrl()}${opts.path}`
  return {
    title: tabTitle(own && own !== opts.title ? own : opts.short || opts.title),
    description,
    alternates: { canonical: url },
    robots: opts.noindex ? { index: false, follow: true } : ROBOTS,
    // Pages de compte : l'adresse complète (jeton) n'est pas transmise à la page suivante
    ...(opts.noindex ? { referrer: 'strict-origin' as const } : {}),
    openGraph: {
      type: opts.type ?? 'website',
      url,
      title,
      description,
      locale: 'fr_FR',
      siteName: 'IA en santé',
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
      images: img ? [{ url: img.src, width: img.width, height: img.height, alt: img.alt }] : [{ url: '/og.jpg', width: 1200, height: 630 }],
    },
  }
}

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Accueil', path: '/' }, ...items].map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: `${siteUrl()}${it.path}`,
  })),
})
