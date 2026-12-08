import type { MetadataRoute } from 'next'
import { getClient, siteUrl } from '../lib/payload'

export const dynamic = 'force-dynamic'
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const statics: MetadataRoute.Sitemap = ['', '/bancs-essai', '/videos', '/actualites', '/masterclass', '/podcast', '/metiers', '/forum', '/rejoindre', '/plan-du-site'].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: p === '' || p === '/actualites' ? 'daily' : 'weekly',
    priority: p === '' ? 1 : 0.8,
  }))
  try {
    const payload = await getClient()
    const pub = { _status: { equals: 'published' } } as const
    const grab = async (collection: 'articles' | 'tools' | 'videos' | 'masterclasses' | 'episodes' | 'professions' | 'pages', prefix: string, where: object = pub) => {
      const { docs } = await payload.find({ collection, where: where as never, limit: 5000, depth: 0, pagination: false, select: { slug: true, updatedAt: true, isExample: true } as never })
      return (docs as { slug?: string; updatedAt: string; isExample?: boolean }[])
        .filter((d) => d.slug && !d.isExample)
        .map((d) => ({ url: `${base}${prefix}/${d.slug}`, lastModified: d.updatedAt, changeFrequency: 'monthly' as const, priority: prefix === '/metiers' ? 0.9 : 0.7 }))
    }
    const lists = await Promise.all([
      grab('professions', '/metiers', {}),
      grab('articles', '/actualites'),
      grab('tools', '/bancs-essai'),
      grab('videos', '/videos'),
      grab('masterclasses', '/masterclass'),
      grab('episodes', '/podcast'),
      grab('pages', ''),
    ])
    return [...statics, ...lists.flat()]
  } catch {
    return statics
  }
}
