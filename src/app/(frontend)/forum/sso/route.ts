import crypto from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { slugify } from '../../../../fields/slug'
import { getClient, siteUrl } from '../../../../lib/payload'

/**
 * Connexion unique au forum Discourse (DiscourseConnect).
 * Réglages Discourse : enable discourse connect = oui,
 * discourse connect url = https://ia-en-sante.fr/forum/sso,
 * discourse connect secret = DISCOURSE_CONNECT_SECRET (identique des deux côtés).
 */
export const dynamic = 'force-dynamic'

const sign = (payload: string, secret: string) => crypto.createHmac('sha256', secret).update(payload).digest('hex')

export async function GET(req: NextRequest) {
  const secret = process.env.DISCOURSE_CONNECT_SECRET
  const sso = req.nextUrl.searchParams.get('sso')
  const sig = req.nextUrl.searchParams.get('sig')
  if (!secret || !sso || !sig) return NextResponse.json({ error: 'Requête incomplète' }, { status: 400 })

  const expected = sign(sso, secret)
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) {
    return NextResponse.json({ error: 'Signature invalide' }, { status: 403 })
  }
  const incoming = new URLSearchParams(Buffer.from(sso, 'base64').toString('utf8'))
  const nonce = incoming.get('nonce')
  const returnUrl = incoming.get('return_sso_url')
  const forum = process.env.NEXT_PUBLIC_FORUM_URL
  if (!nonce || !returnUrl || (forum && !returnUrl.startsWith(forum))) return NextResponse.json({ error: 'Retour non autorisé' }, { status: 400 })

  const payload = await getClient()
  const { user } = await payload.auth({ headers: req.headers })
  if (!user || user.collection !== 'members') {
    const back = `/forum/sso?${req.nextUrl.searchParams.toString()}`
    return NextResponse.redirect(`${siteUrl()}/connexion?suite=${encodeURIComponent(back)}`)
  }
  const m = user as unknown as { id: number; email: string; firstName: string; lastName: string; profession: string; forumUsername?: string; status?: string; _verified?: boolean }
  if (m.status === 'suspended') return NextResponse.json({ error: 'Compte suspendu' }, { status: 403 })

  let username = m.forumUsername
  if (!username) {
    username = slugify(`${m.firstName}.${m.lastName}`).replace(/-/g, '.').slice(0, 20) || `membre${m.id}`
    await payload.update({ collection: 'members', id: m.id, data: { forumUsername: username }, overrideAccess: true, context: { skipHubspot: true } }).catch(() => null)
  }
  const out = new URLSearchParams({
    nonce,
    email: m.email,
    external_id: String(m.id),
    username,
    name: `${m.firstName} ${m.lastName}`,
    add_groups: m.profession,
    require_activation: m._verified === false ? 'true' : 'false',
  })
  const b64 = Buffer.from(out.toString()).toString('base64')
  const target = new URL(returnUrl)
  target.searchParams.set('sso', b64)
  target.searchParams.set('sig', sign(b64, secret))
  return NextResponse.redirect(target.toString())
}
