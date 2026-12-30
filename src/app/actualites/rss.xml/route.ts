import { listArticles, mediaSrc, siteUrl } from '../../../lib/payload'

export const dynamic = 'force-dynamic'

const x = (s?: string | null) => (s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Flux RSS des actualités (lecteurs de flux, Google Actualités, automatisations). */
export async function GET() {
  const base = siteUrl()
  const { docs } = await listArticles({ limit: 30 })
  const items = docs
    .map((a) => {
      const url = `${base}/actualites/${a.slug}`
      const img = mediaSrc(a.cover, 'og')
      const src = img ? (img.src.startsWith('http') ? img.src : base + img.src) : ''
      return `<item><title>${x(a.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>${a.publishedAt ? `<pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>` : ''}<description>${x(a.excerpt)}</description>${src ? `<media:content url="${x(src)}" medium="image"/>` : ''}</item>`
    })
    .join('')
  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>IA en santé - Actualités</title><link>${base}/actualites</link><description>Les actualités de l’IA en santé, datées et sourcées, pour les soignants.</description><language>fr-FR</language><atom:link href="${base}/actualites/rss.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=900' } })
}
