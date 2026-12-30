import { listArticles, listEpisodes, listProfessions, listTools, siteUrl } from '../../lib/payload'

export const dynamic = 'force-dynamic'

/** Résumé du site pour les assistants IA (convention llms.txt). */
export async function GET() {
  const b = siteUrl()
  const [arts, eps, profs, tools] = await Promise.all([listArticles({ limit: 50 }), listEpisodes(undefined, 30), listProfessions(), listTools(undefined, 50)])
  const li = (rows: [string, string, (string | null | undefined)?][]) => rows.map(([t, p, d]) => `- [${t}](${b}${p})${d ? ` : ${d.replace(/\s+/g, ' ')}` : ''}`).join('\n')
  const published = tools.filter((t) => !t.isExample)
  const body = [
    '# IA en santé',
    '> Communauté francophone de soignants autour de l’intelligence artificielle en santé, animée par Elliacare : bancs d’essai d’outils, actualités datées et sourcées, vidéos d’astuces, masterclass, podcast et forum.',
    `## Rubriques\n${li([['Bancs d’essai', '/bancs-essai'], ['Actualités', '/actualites'], ['Vidéos d’astuces', '/videos'], ['Masterclass', '/masterclass'], ['Podcast Santé et IA', '/podcast'], ['Guides par métier', '/metiers'], ['Forum', '/forum'], ['Charte', '/charte']])}`,
    `## Actualités\n${li(arts.docs.map((a) => [a.title, `/actualites/${a.slug}`, a.excerpt]))}`,
    `## Guides par métier\n${li(profs.map((p) => [p.headline, `/metiers/${p.slug}`]))}`,
    published.length ? `## Bancs d’essai\n${li(published.map((t) => [t.name, `/bancs-essai/${t.slug}`, t.summary]))}` : '',
    `## Podcast\n${li(eps.map((e) => [e.title, `/podcast/${e.slug}`]))}`,
  ]
  return new Response(body.filter(Boolean).join('\n\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } })
}
