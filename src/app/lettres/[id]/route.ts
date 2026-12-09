import { headers } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { renderNewsletter } from '../../../lib/newsletter'
import type { Newsletter } from '../../../payload-types'

/** Version web d'une lettre envoyée ; aperçu des brouillons pour l'équipe (?apercu=1). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config })
  const preview = new URL(req.url).searchParams.get('apercu') === '1'
  let staff = false
  if (preview) {
    const { user } = await payload.auth({ headers: await headers() }).catch(() => ({ user: null }))
    staff = Boolean(user && user.collection === 'users')
  }
  const doc = (await payload.findByID({ collection: 'newsletters', id, depth: 2, overrideAccess: true }).catch(() => null)) as Newsletter | null
  if (!doc || (doc.status !== 'sent' && !staff)) return new Response('Lettre introuvable', { status: 404 })
  const { html } = renderNewsletter(doc, { webVersion: true })
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'private, no-store',
      ...(staff ? { 'X-Robots-Tag': 'noindex' } : {}),
    },
  })
}
