import type { Metadata } from 'next'
import { mediaSrc, siteUrl } from './payload'

type SeoDoc = { meta?: { title?: string | null; description?: string | null; image?: unknown } | null }

/** Métadonnées d'une page : titre, description, canonique, partage. */
export function pageMeta(opts: {
  title: string
  description?: string | null
  path: string
  doc?: SeoDoc | null
  image?: unknown
  type?: 'website' | 'article'
  publishedTime?: string | null
  noindex?: boolean
}): Metadata {
  const title = opts.doc?.meta?.title?.replace(/\s*\|\s*IA en santé\s*$/, '') || opts.title
  const description = opts.doc?.meta?.description || opts.description || undefined
  const img = mediaSrc(opts.doc?.meta?.image ?? opts.image, 'og')
  const url = `${siteUrl()}${opts.path}`
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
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
