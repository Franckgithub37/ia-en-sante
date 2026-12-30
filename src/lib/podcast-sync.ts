import type { Payload } from 'payload'
import { slugify } from '../fields/slug'

/**
 * Synchronise le podcast « Santé et IA » depuis son flux RSS (Spotify for Creators) :
 * garde les 15 derniers épisodes, avec le lien Spotify de chacun pour le lecteur intégré.
 * Appelé au démarrage, puis chaque jour, et à la demande (POST /api/episodes/sync).
 */

export const PODCAST_RSS_URL = process.env.PODCAST_RSS_URL || 'https://anchor.fm/s/1063e7770/podcast/rss'
export const PODCAST_KEEP = 15

type RssEpisode = {
  guid: string
  title: string
  link: string
  description: string
  publishedAt?: string
  durationMinutes?: number
  number: number
}

const UA = { 'user-agent': 'Mozilla/5.0 (compatible; IA-en-sante/1.0; +https://ia-en-sante.fr)' }

function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
}

/** HTML de la description vers texte lisible (paragraphes conservés, liens en clair). */
export function htmlToText(html: string) {
  return decode(html)
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, txt) => (txt.trim() === href ? href : `${txt} (${href})`))
    .replace(/<\/(p|div|li|h\d)>|<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n\n')
    .trim()
}

function tag(item: string, name: string) {
  const m = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i').exec(item)
  return m ? decode(m[1]).trim() : ''
}

function minutes(d: string) {
  if (!d) return undefined
  const parts = d.split(':').map(Number)
  if (parts.some(Number.isNaN)) return undefined
  const s = parts.reduce((acc, p) => acc * 60 + p, 0)
  return Math.max(1, Math.round(s / 60))
}

export async function readFeed(): Promise<{ episodes: RssEpisode[] }> {
  const res = await fetch(PODCAST_RSS_URL, { headers: UA, signal: AbortSignal.timeout(20000) })
  if (!res.ok) throw new Error(`Flux du podcast indisponible (${res.status})`)
  const xml = await res.text()
  const items = xml.split(/<item>/i).slice(1).map((s) => s.split(/<\/item>/i)[0])
  const total = items.length
  const episodes = items.map((it, i) => {
    const dur = tag(it, 'itunes:duration')
    return {
      guid: tag(it, 'guid'),
      title: tag(it, 'title'),
      link: tag(it, 'link'),
      description: htmlToText(tag(it, 'description') || tag(it, 'content:encoded')),
      publishedAt: tag(it, 'pubDate') ? new Date(tag(it, 'pubDate')).toISOString() : undefined,
      durationMinutes: minutes(dur),
      number: Number(tag(it, 'itunes:episode')) || total - i,
    }
  })
  return { episodes }
}

/** Correspondance titre → lien open.spotify.com, lue sur la page publique Spotify for Creators. */
export async function readSpotifyLinks(episodeUrl?: string): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  if (!episodeUrl) return map
  try {
    const res = await fetch(episodeUrl.replace('podcasters.spotify.com/pod/show/', 'creators.spotify.com/pod/profile/'), {
      headers: UA,
      signal: AbortSignal.timeout(20000),
    })
    if (!res.ok) return map
    const html = await res.text()
    const re = /"spotifyUrl":"([^"]+)"/g
    let m: RegExpExecArray | null
    while ((m = re.exec(html))) {
      const before = html.slice(Math.max(0, m.index - 4000), m.index)
      const titles = [...before.matchAll(/"title":"((?:[^"\\]|\\.)*)"/g)]
      const last = titles.at(-1)?.[1]
      if (!last) continue
      const title = JSON.parse(`"${last}"`) as string
      const url = JSON.parse(`"${m[1]}"`) as string
      map.set(norm(title), url)
    }
  } catch {
    /* le lien Spotify reste vide : la fiche garde le lien de l'épisode */
  }
  return map
}

const norm = (s: string) => s.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase()

function summaryOf(text: string) {
  const first = text.split('\n').find((l) => l.trim().length > 40) ?? text
  const sentences = first.match(/[^.!?]+[.!?]+/g) ?? [first]
  let out = ''
  for (const s of sentences) {
    if ((out + s).length > 300) break
    out += s
  }
  return (out || first.slice(0, 297) + '…').trim()
}

export async function syncPodcast(payload: Payload) {
  const { episodes } = await readFeed()
  const latest = episodes.slice(0, PODCAST_KEEP)
  const spotify = await readSpotifyLinks(latest[0]?.link)
  const ctx = { skipRevalidate: false }
  const keep = new Set<number>()
  let created = 0
  let updated = 0

  for (const ep of latest) {
    const spotifyUrl = spotify.get(norm(ep.title)) ?? null
    const existing = await payload.find({
      collection: 'episodes',
      where: { or: [{ guid: { equals: ep.guid } }, ...(spotifyUrl ? [{ spotifyUrl: { equals: spotifyUrl } }] : [])] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      draft: true,
    })
    const data = {
      guid: ep.guid,
      title: ep.title,
      number: ep.number,
      summary: summaryOf(ep.description),
      showNotes: ep.description,
      audioUrl: ep.link,
      spotifyUrl: spotifyUrl ?? existing.docs[0]?.spotifyUrl ?? null,
      publishedAt: ep.publishedAt,
      durationMinutes: ep.durationMinutes ?? existing.docs[0]?.durationMinutes ?? null,
      comingSoon: false,
      _status: 'published' as const,
    }
    if (existing.docs[0]) {
      // Rien de nouveau : ne pas réécrire la fiche, sa date de mise à jour doit rester vraie (plan du site)
      const old = existing.docs[0] as unknown as Record<string, unknown>
      const val = (k: string, v: unknown) => (k === 'publishedAt' && v ? new Date(v as string).getTime() : (v ?? null))
      if (Object.entries(data).every(([k, v]) => val(k, old[k]) === val(k, v))) {
        keep.add(Number(existing.docs[0].id))
        continue
      }
      const doc = await payload.update({ collection: 'episodes', id: existing.docs[0].id, data: data as never, overrideAccess: true, context: ctx })
      keep.add(Number(doc.id))
      updated++
    } else {
      const doc = await payload.create({
        collection: 'episodes',
        data: { ...data, slug: slugify(ep.title) } as never,
        overrideAccess: true,
        context: ctx,
      })
      keep.add(Number(doc.id))
      created++
    }
  }

  // Le site n'affiche que les 15 derniers (limite de la page Podcast) ; les pages plus anciennes
  // restent en ligne pour ne pas casser les adresses déjà connues de Google.
  payload.logger.info(`Podcast synchronisé : ${created} ajouté(s), ${updated} mis à jour.`)
  return { created, updated, total: keep.size }
}
