import type { MetadataRoute } from 'next'
import { getClient, mediaSrc, siteUrl } from '../lib/payload'

export const dynamic = 'force-dynamic'

type Row = { slug?: string; updatedAt: string; isExample?: boolean; comingSoon?: boolean; startsAt?: string; replayUrl?: string; cover?: unknown }

/** Seules les pages avec un vrai contenu : ni exemples, ni vidéos « bientôt », ni masterclass sans date, ni pages légales. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const page = (p: string, lastModified?: string) => ({ url: `${base}${p}`, ...(lastModified ? { lastModified } : {}) })
  const plain = ['/bancs-essai', '/videos', '/masterclass', '/metiers', '/forum', '/rejoindre', '/charte'].map((p) => page(p))
  try {
    const payload = await getClient()
    const grab = async (collection: 'articles' | 'tools' | 'videos' | 'masterclasses' | 'episodes' | 'professions', prefix: string) => {
      const where = collection === 'professions' ? {} : { _status: { equals: 'published' } }
      const { docs } = await payload.find({ collection, where: where as never, limit: 5000, depth: collection === 'articles' ? 1 : 0, pagination: false })
      return (docs as unknown as Row[])
        .filter((d) => d.slug && !d.isExample)
        .filter((d) => collection !== 'videos' || !d.comingSoon)
        .filter((d) => collection !== 'masterclasses' || d.startsAt || d.replayUrl)
        .map((d) => {
          const img = collection === 'articles' ? mediaSrc(d.cover, 'wide') : null
          const src = img ? (img.src.startsWith('http') ? img.src : `${base}${img.src}`) : null
          return { ...page(`${prefix}/${d.slug}`, d.updatedAt), ...(src ? { images: [src] } : {}) }
        })
    }
    const [profs, articles, tools, videos, masterclasses, episodes] = await Promise.all([
      grab('professions', '/metiers'),
      grab('articles', '/actualites'),
      grab('tools', '/bancs-essai'),
      grab('videos', '/videos'),
      grab('masterclasses', '/masterclass'),
      grab('episodes', '/podcast'),
    ])
    const last = (rows: { lastModified?: string }[]) => rows.map((r) => r.lastModified ?? '').sort().at(-1) || undefined
    return [page('', last([...articles, ...episodes])), page('/actualites', last(articles)), page('/podcast', last(episodes)), ...plain, ...profs, ...articles, ...tools, ...videos, ...masterclasses, ...episodes]
  } catch {
    return [page(''), page('/actualites'), page('/podcast'), ...plain]
  }
}
