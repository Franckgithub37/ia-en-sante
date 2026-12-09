import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'
import type { Article, Episode, Masterclass, Media, Profession, Tool, Video } from '../payload-types'

export const getClient = cache(async () => getPayload({ config }))

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
export const forumUrl = () => (process.env.NEXT_PUBLIC_FORUM_URL || '').replace(/\/$/, '')

const published: Where = { _status: { equals: 'published' } }

/** Ne fait jamais tomber une page : en cas d'erreur de base, renvoie la valeur de repli. */
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn()
  } catch (err) {
    console.error('[data]', (err as Error).message)
    return fallback
  }
}

export const getHome = cache(() => safe(async () => (await getClient()).findGlobal({ slug: 'home', depth: 1 }), null))
export const getSettings = cache(() => safe(async () => (await getClient()).findGlobal({ slug: 'settings', depth: 1 }), null))

export const listArticles = (opts: { limit?: number; page?: number; where?: Where } = {}) =>
  safe(
    async () => {
      const res = await (await getClient()).find({
        collection: 'articles',
        where: { and: [published, ...(opts.where ? [opts.where] : [])] },
        sort: '-publishedAt',
        limit: opts.limit ?? 12,
        page: opts.page ?? 1,
        depth: 1,
      })
      return { docs: res.docs as Article[], totalPages: res.totalPages, page: res.page ?? 1, totalDocs: res.totalDocs }
    },
    { docs: [] as Article[], totalPages: 0, page: 1, totalDocs: 0 },
  )

const one = async <T>(collection: 'articles' | 'tools' | 'videos' | 'masterclasses' | 'episodes' | 'professions' | 'pages', slug: string) =>
  safe(async () => {
    const res = await (await getClient()).find({
      collection,
      where: collection === 'professions' ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, published] },
      limit: 1,
      depth: 2,
    })
    return (res.docs[0] as T) ?? null
  }, null as T | null)

export const getArticle = cache((slug: string) => one<Article>('articles', slug))
export const getTool = cache((slug: string) => one<Tool>('tools', slug))
export const getVideo = cache((slug: string) => one<Video>('videos', slug))
export const getMasterclass = cache((slug: string) => one<Masterclass>('masterclasses', slug))
export const getEpisode = cache((slug: string) => one<Episode>('episodes', slug))
export const getProfession = cache((slug: string) => one<Profession>('professions', slug))
export const getPage = cache((slug: string) => one<import('../payload-types').Page>('pages', slug))

const list = <T>(collection: 'tools' | 'videos' | 'masterclasses' | 'episodes' | 'professions', sort: string, limit = 50, where?: Where) =>
  safe(async () => {
    const res = await (await getClient()).find({
      collection,
      where: collection === 'professions' ? where ?? {} : { and: [published, ...(where ? [where] : [])] },
      sort,
      limit,
      depth: 1,
    })
    return res.docs as T[]
  }, [] as T[])

export const listTools = (where?: Where, limit = 100) => list<Tool>('tools', '-testedAt', limit, where)
export const listVideos = (where?: Where, limit = 100) => list<Video>('videos', 'order', limit, where)
export const listMasterclasses = (where?: Where, limit = 100) => list<Masterclass>('masterclasses', 'startsAt', limit, where)
export const listEpisodes = (where?: Where, limit = 100) => list<Episode>('episodes', '-number', limit, where)
export const listProfessions = () => list<Profession>('professions', 'order', 100)

/** Image d'un média Payload : choisit la taille adaptée. */
export function mediaSrc(m: unknown, size: 'thumb' | 'card' | 'wide' | 'og' = 'card'): { src: string; alt: string; width?: number; height?: number; kind?: string } | null {
  if (!m || typeof m !== 'object') return null
  const media = m as Media
  const s = media.sizes?.[size]
  const src = s?.url || media.url
  if (!src) return null
  return { src, alt: media.alt ?? '', width: s?.width ?? media.width ?? undefined, height: s?.height ?? media.height ?? undefined, kind: media.kind ?? undefined }
}

export const frDate = (iso?: string | null, withTime = false) => {
  if (!iso) return ''
  const d = new Date(iso)
  return withTime
    ? d.toLocaleString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }).replace(':', ' h ')
    : d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Paris' })
}
