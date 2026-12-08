import type { Payload, PayloadRequest } from 'payload'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { ARTICLE_CATEGORIES } from './constants'
import { slugify } from '../fields/slug'

/**
 * Format attendu de n8n (POST /api/articles/ingest) :
 * {
 *   "notionId": "...",                       // clé de mise à jour : renvoyer le même id met à jour l'article
 *   "title": "...", "excerpt": "...",
 *   "markdown": "## Intertitre\n\nTexte...",  // corps de l'article en Markdown
 *   "whatChanges": "- point 1\n- point 2",    // encadré « Ce que ça change pour vous » (Markdown, facultatif)
 *   "category": "reglementation",             // voir ARTICLE_CATEGORIES
 *   "professions": ["infirmiers-liberaux"],   // slugs des pages métier (facultatif)
 *   "sources": [{ "label": "HAS", "url": "https://...", "date": "2026-11-27" }],
 *   "images": [{ "url": "https://... ou data:image/png;base64,...", "alt": "...", "kind": "generated", "role": "cover" }],
 *   "publishedAt": "2026-12-08", "featured": false,
 *   "publish": true                           // false : reste en brouillon dans l'administration
 * }
 */
export type IngestArticleInput = {
  notionId?: string
  title: string
  excerpt: string
  markdown: string
  whatChanges?: string
  category: string
  professions?: string[]
  sources: { label: string; url?: string; date?: string }[]
  images?: { url: string; alt: string; kind?: 'photo' | 'generated' | 'diagram'; role?: 'cover' | 'gallery'; credit?: string }[]
  publishedAt?: string
  featured?: boolean
  publish?: boolean
  slug?: string
}

const MAX_IMAGE = 15 * 1024 * 1024

async function loadImage(url: string): Promise<{ data: Buffer; mimetype: string; ext: string }> {
  if (url.startsWith('data:')) {
    const m = /^data:([^;]+);base64,(.+)$/s.exec(url)
    if (!m) throw new Error('Image en base64 illisible')
    const data = Buffer.from(m[2], 'base64')
    return { data, mimetype: m[1], ext: m[1].split('/')[1] || 'png' }
  }
  if (!/^https:\/\//.test(url)) throw new Error(`Adresse d'image refusée (https obligatoire) : ${url.slice(0, 80)}`)
  const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!res.ok) throw new Error(`Image introuvable (${res.status}) : ${url.slice(0, 80)}`)
  const mimetype = res.headers.get('content-type')?.split(';')[0] || 'image/jpeg'
  if (!mimetype.startsWith('image/')) throw new Error(`Le lien ne renvoie pas une image : ${url.slice(0, 80)}`)
  const data = Buffer.from(await res.arrayBuffer())
  return { data, mimetype, ext: mimetype.split('/')[1] || 'jpg' }
}

export async function ingestArticle(payload: Payload, input: IngestArticleInput, user: NonNullable<PayloadRequest['user']>) {
  const errors: string[] = []
  if (!input.title?.trim()) errors.push('title manquant')
  if (!input.excerpt?.trim()) errors.push('excerpt manquant')
  if (!input.markdown?.trim()) errors.push('markdown manquant')
  if (!ARTICLE_CATEGORIES.some((c) => c.value === input.category)) errors.push(`category inconnue (${ARTICLE_CATEGORIES.map((c) => c.value).join(', ')})`)
  if (!Array.isArray(input.sources) || !input.sources.some((s) => s?.label)) errors.push('au moins une source est obligatoire')
  if (errors.length) throw new Error(errors.join(' ; '))

  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  const content = convertMarkdownToLexical({ editorConfig, markdown: input.markdown })
  const whatChanges = input.whatChanges?.trim() ? convertMarkdownToLexical({ editorConfig, markdown: input.whatChanges }) : undefined

  // Pages métier reliées
  let professionIds: number[] = []
  if (input.professions?.length) {
    const { docs } = await payload.find({ collection: 'professions', where: { slug: { in: input.professions } }, limit: 50, depth: 0 })
    professionIds = docs.map((d) => Number(d.id))
  }

  // Images : la première « cover » (ou la première tout court) devient l'image principale
  let cover: number | undefined
  const gallery: number[] = []
  for (const [i, img] of (input.images ?? []).slice(0, 8).entries()) {
    const file = await loadImage(img.url)
    if (file.data.length > MAX_IMAGE) throw new Error('Image trop lourde (15 Mo maximum)')
    const media = await payload.create({
      collection: 'media',
      data: { alt: img.alt || input.title, kind: img.kind ?? 'generated', credit: img.credit },
      file: { data: file.data, mimetype: file.mimetype, name: `${slugify(input.title).slice(0, 50)}-${i + 1}.${file.ext}`, size: file.data.length },
      overrideAccess: true,
    })
    if (!cover && (img.role === 'cover' || i === 0)) cover = Number(media.id)
    else gallery.push(Number(media.id))
  }

  const data = {
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    content,
    whatChanges,
    category: input.category as (typeof ARTICLE_CATEGORIES)[number]['value'],
    professions: professionIds,
    sources: input.sources.filter((s) => s?.label).map((s) => ({ label: s.label, url: s.url, date: s.date })),
    publishedAt: input.publishedAt || new Date().toISOString(),
    featured: Boolean(input.featured),
    origin: 'n8n' as const,
    notionId: input.notionId,
    ...(input.slug ? { slug: input.slug } : {}),
    ...(cover ? { cover } : {}),
    ...(gallery.length ? { gallery } : {}),
    _status: (input.publish === false ? 'draft' : 'published') as 'draft' | 'published',
  }

  const existing = input.notionId
    ? (await payload.find({ collection: 'articles', where: { notionId: { equals: input.notionId } }, limit: 1, depth: 0, draft: true })).docs[0]
    : undefined

  const doc = existing
    ? await payload.update({ collection: 'articles', id: Number(existing.id), data, user, overrideAccess: true, draft: input.publish === false })
    : await payload.create({ collection: 'articles', data, user, overrideAccess: true, draft: input.publish === false })

  const site = process.env.NEXT_PUBLIC_SITE_URL || ''
  return { created: !existing, id: doc.id, slug: doc.slug, status: doc._status, url: `${site}/actualites/${doc.slug}` }
}
