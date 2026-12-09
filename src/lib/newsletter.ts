import crypto from 'node:crypto'
import type { Payload, Where } from 'payload'
import type { Article, Episode, Masterclass, Member, Newsletter, Tool, Video } from '../payload-types'
import { ARTICLE_CATEGORIES, INTERESTS, labelOf } from './constants'

/**
 * Lettre « News IA » : composition, rendu e-mail (tableaux, styles en ligne), destinataires
 * et envoi. Les membres reçoivent la lettre selon leurs envois souhaités (et leur métier si la
 * lettre est ciblée). Chaque e-mail porte un lien de désinscription personnel en un clic.
 */

const site = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://ia-en-sante.fr').replace(/\/$/, '')

const C = { ink: '#0A1F44', ac: '#FF7A1A', ac2: '#EC6608', bone: '#F4F1EA', black: '#0E0E0E', mut: '#44516A', line: '#D9DFEA', tint: '#EEF6FC' }
const DISP = "'Big Shoulders Display','Arial Narrow',Impact,Arial,sans-serif"
const BODY = "'Inter Tight',Helvetica,Arial,sans-serif"

const esc = (s?: string | null) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const frDate = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }) : '')

function mediaUrl(m: unknown, size = 'card'): string | null {
  if (!m || typeof m !== 'object') return null
  const media = m as { url?: string | null; sizes?: Record<string, { url?: string | null } | undefined> }
  const u = media.sizes?.[size]?.url || media.url
  if (!u) return null
  return u.startsWith('http') ? u : `${site()}${u}`
}

/** Jeton de désinscription : lié au membre, signé avec le secret du site. */
export function unsubscribeToken(memberId: string | number) {
  return crypto.createHmac('sha256', process.env.PAYLOAD_SECRET || 'iaes').update(`unsub:${memberId}`).digest('base64url').slice(0, 32)
}
export const verifyUnsubscribe = (memberId: string, token: string) => {
  const a = Buffer.from(unsubscribeToken(memberId))
  const b = Buffer.from(token || '')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

type Filled = {
  articles: Article[]
  video: Video | null
  episode: Episode | null
  tool: Tool | null
  masterclass: Masterclass | null
}

const rel = <T,>(v: unknown): T | null => (v && typeof v === 'object' ? (v as T) : null)

export function contentOf(doc: Newsletter): Filled {
  return {
    articles: (doc.articles ?? []).map((a) => rel<Article>(a)).filter(Boolean) as Article[],
    video: rel<Video>(doc.video),
    episode: rel<Episode>(doc.episode),
    tool: rel<Tool>(doc.tool),
    masterclass: rel<Masterclass>(doc.masterclass),
  }
}

/** Propose le contenu : les nouveautés publiées depuis la dernière lettre envoyée. */
export async function suggestContent(payload: Payload) {
  const last = await payload.find({ collection: 'newsletters', where: { status: { equals: 'sent' } }, sort: '-sentAt', limit: 1, depth: 0, overrideAccess: true })
  const since = last.docs[0]?.sentAt
  const pub = (extra?: Where): Where => ({ and: [{ _status: { equals: 'published' } }, ...(extra ? [extra] : [])] })
  const recent: Where | undefined = since ? { publishedAt: { greater_than: since } } : undefined
  const [articles, videos, episodes, tools, mcs] = await Promise.all([
    payload.find({ collection: 'articles', where: pub(recent), sort: '-publishedAt', limit: 3, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'videos', where: pub({ comingSoon: { not_equals: true } }), sort: '-publishedAt', limit: 1, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'episodes', where: pub(), sort: '-number', limit: 1, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'tools', where: pub({ isExample: { not_equals: true } }), sort: '-testedAt', limit: 1, depth: 0, overrideAccess: true }),
    payload.find({ collection: 'masterclasses', where: pub({ startsAt: { greater_than: new Date().toISOString() } }), sort: 'startsAt', limit: 1, depth: 0, overrideAccess: true }),
  ])
  // Moins de 3 nouveautés depuis la dernière lettre : on complète avec les plus récentes
  let arts = articles.docs.map((a) => a.id)
  if (arts.length < 3) {
    const more = await payload.find({ collection: 'articles', where: pub(), sort: '-publishedAt', limit: 3, depth: 0, overrideAccess: true })
    arts = [...new Set([...arts, ...more.docs.map((a) => a.id)])].slice(0, 3)
  }
  return {
    articles: arts,
    video: videos.docs[0]?.id ?? null,
    episode: episodes.docs[0]?.id ?? null,
    tool: tools.docs[0]?.id ?? null,
    masterclass: mcs.docs[0]?.id ?? null,
  }
}

const utm = (url: string, campaign: string, content: string) => `${url}${url.includes('?') ? '&' : '?'}utm_source=news-ia&utm_medium=email&utm_campaign=${encodeURIComponent(campaign)}&utm_content=${encodeURIComponent(content)}`

function button(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${C.ac}" style="background:${C.ac}"><a href="${href}" style="display:inline-block;padding:13px 22px;font:700 13px/1 ${BODY};letter-spacing:.08em;text-transform:uppercase;color:#1A0E00;text-decoration:none">${esc(label)} &rarr;</a></td></tr></table>`
}

function kicker(n: string, label: string) {
  return `<p style="margin:0 0 10px;font:700 12px/1.2 ${BODY};letter-spacing:.18em;text-transform:uppercase;color:${C.ac2}">${n} &middot; ${esc(label)}</p>`
}

function h2(text: string, href?: string) {
  const t = esc(text)
  return `<h2 style="margin:0 0 10px;font:800 26px/1.05 ${DISP};text-transform:uppercase;color:${C.ink}">${href ? `<a href="${href}" style="color:${C.ink};text-decoration:none">${t}</a>` : t}</h2>`
}

const p = (text?: string | null) => (text ? `<p style="margin:0 0 16px;font:400 16px/1.55 ${BODY};color:${C.mut}">${esc(text)}</p>` : '')
const block = (inner: string, bg = '#ffffff') => `<tr><td bgcolor="${bg}" style="background:${bg};padding:30px 32px;border-top:1px solid ${C.line}">${inner}</td></tr>`

export type Rendered = { subject: string; preheader: string; html: string; text: string }

export function renderNewsletter(doc: Newsletter, opts: { member?: Pick<Member, 'id' | 'firstName'> | null; webVersion?: boolean } = {}): Rendered {
  const c = contentOf(doc)
  const campaign = `news-ia-${(doc.sentAt || doc.updatedAt || new Date().toISOString()).slice(0, 10)}`
  const S = site()
  const link = (path: string, what: string) => utm(`${S}${path}`, campaign, what)
  const hello = opts.member?.firstName ? `Bonjour ${esc(opts.member.firstName)},` : 'Bonjour,'
  const unsub = opts.member ? `${S}/lettres/desinscription?m=${opts.member.id}&t=${unsubscribeToken(opts.member.id)}` : `${S}/mon-compte`
  const web = `${S}/lettres/${doc.id}`
  const parts: string[] = []
  let n = 0
  const num = () => String(++n).padStart(2, '0')
  const text: string[] = [`${doc.subject}`, '', hello, '', doc.intro ?? '', '']

  if (doc.intro) parts.push(block(`<p style="margin:0 0 12px;font:600 18px/1.5 ${BODY};color:${C.ink}">${hello}</p>${p(doc.intro)}`))

  if (c.articles.length) {
    const items = c.articles
      .map((a, i) => {
        const img = mediaUrl(a.cover, 'card')
        text.push(`${i + 1}. ${a.title}\n${a.excerpt ?? ''}\n${link(`/actualites/${a.slug}`, `actu-${i + 1}`)}\n`)
        return `<tr><td style="padding:${i ? '22px' : '4px'} 0 0">
          ${img ? `<a href="${link(`/actualites/${a.slug}`, `actu-${i + 1}-img`)}"><img src="${img}" width="536" alt="${esc((a.cover as { alt?: string })?.alt)}" style="display:block;width:100%;max-width:536px;height:auto;border:0;margin:0 0 14px"></a>` : ''}
          <p style="margin:0 0 6px;font:700 11px/1 ${BODY};letter-spacing:.14em;text-transform:uppercase;color:${C.ac2}">${esc(labelOf(ARTICLE_CATEGORIES, a.category))} &middot; ${frDate(a.publishedAt)}</p>
          ${h2(a.title, link(`/actualites/${a.slug}`, `actu-${i + 1}`))}
          ${p(a.excerpt)}
          <a href="${link(`/actualites/${a.slug}`, `actu-${i + 1}-lire`)}" style="font:700 14px ${BODY};color:${C.ink}">Lire l’actualité &rarr;</a>
        </td></tr>`
      })
      .join('')
    parts.push(block(`${kicker(num(), 'Les actualités de la semaine')}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${items}</table>`))
  }

  if (c.video) {
    const v = c.video
    const img = mediaUrl(v.poster, 'wide')
    text.push(`La vidéo d’astuce : ${v.title}\n${link(`/videos/${v.slug}`, 'video')}\n`)
    parts.push(
      block(
        `${kicker(num(), 'La vidéo d’astuce')}${img ? `<a href="${link(`/videos/${v.slug}`, 'video-img')}"><img src="${img}" width="536" alt="${esc(v.title)}" style="display:block;width:100%;max-width:536px;height:auto;border:0;margin:0 0 14px"></a>` : ''}${h2(v.title, link(`/videos/${v.slug}`, 'video'))}${p(v.description)}${button(link(`/videos/${v.slug}`, 'video-btn'), 'Regarder la vidéo')}`,
        C.tint,
      ),
    )
  }

  if (c.episode) {
    const e = c.episode
    text.push(`Le podcast : ${e.title}\n${link(`/podcast/${e.slug}`, 'podcast')}\n`)
    parts.push(
      block(
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td width="120" valign="top" bgcolor="${C.ink}" style="background:${C.ink};padding:14px;text-align:left">
            <p style="margin:0;font:800 12px/1 ${DISP};letter-spacing:.1em;text-transform:uppercase;color:${C.bone}">Santé et IA</p>
            <p style="margin:18px 0 0;font:900 58px/.8 ${DISP};color:${C.ac}">${String(e.number ?? '').padStart(2, '0')}</p>
          </td>
          <td valign="top" style="padding:0 0 0 20px">
            ${kicker(num(), 'Le podcast')}${h2(e.title, link(`/podcast/${e.slug}`, 'podcast'))}
            <p style="margin:0 0 14px;font:400 14px/1.5 ${BODY};color:${C.mut}">${frDate(e.publishedAt)}${e.durationMinutes ? ` &middot; ${e.durationMinutes} min` : ''}</p>
            ${button(link(`/podcast/${e.slug}`, 'podcast-btn'), 'Écouter l’épisode')}
          </td></tr></table>`,
      ),
    )
  }

  if (c.tool) {
    const t = c.tool
    text.push(`Le banc d’essai : ${t.name}\n${link(`/bancs-essai/${t.slug}`, 'banc')}\n`)
    parts.push(block(`${kicker(num(), 'Le banc d’essai')}${h2(t.name, link(`/bancs-essai/${t.slug}`, 'banc'))}${p(t.summary)}${typeof t.overall === 'number' ? `<p style="margin:0 0 16px;font:900 40px/1 ${DISP};color:${C.ink}">${String(t.overall).replace('.', ',')}<span style="font-size:18px;color:${C.mut}">/5</span></p>` : ''}${button(link(`/bancs-essai/${t.slug}`, 'banc-btn'), 'Lire le test complet')}`))
  }

  if (c.masterclass) {
    const m = c.masterclass
    text.push(`La prochaine masterclass : ${m.title} (${frDate(m.startsAt)})\n${link(`/masterclass/${m.slug}`, 'masterclass')}\n`)
    parts.push(block(`${kicker(num(), 'La prochaine masterclass')}${h2(m.title, link(`/masterclass/${m.slug}`, 'masterclass'))}<p style="margin:0 0 14px;font:700 14px/1.4 ${BODY};color:${C.ac2};text-transform:uppercase;letter-spacing:.1em">${frDate(m.startsAt)}</p>${p(m.summary)}${button(link(`/masterclass/${m.slug}`, 'masterclass-btn'), 'Je m’inscris')}`, C.tint))
  }

  if (doc.tip) {
    text.push(`L’astuce de la semaine : ${doc.tip}\n`)
    parts.push(block(`${kicker(num(), 'L’astuce de la semaine')}<p style="margin:0;padding:16px 18px;border-left:4px solid ${C.ac};background:${C.tint};font:500 16px/1.55 ${BODY};color:${C.ink};white-space:pre-line">${esc(doc.tip)}</p>`))
  }

  if (doc.forumTitle && doc.forumUrl) {
    text.push(`Sur le forum : ${doc.forumTitle}\n${doc.forumUrl}\n`)
    parts.push(block(`${kicker(num(), 'Sur le forum cette semaine')}${h2(doc.forumTitle, utm(doc.forumUrl, campaign, 'forum'))}${button(utm(doc.forumUrl, campaign, 'forum-btn'), 'Répondre sur le forum')}`))
  }

  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(doc.subject)}</title></head>
<body style="margin:0;padding:0;background:#E9EEF5">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(doc.preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#E9EEF5" style="background:#E9EEF5"><tr><td align="center" style="padding:24px 12px">
${opts.webVersion ? '' : `<p style="margin:0 0 10px;font:400 12px ${BODY};color:${C.mut}">Mal affichée ? <a href="${web}" style="color:${C.mut}">Voir la lettre dans le navigateur</a></p>`}
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
<tr><td bgcolor="${C.black}" style="background:${C.black};padding:26px 32px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td style="font:800 22px/1 ${DISP};letter-spacing:.04em;text-transform:uppercase;color:${C.bone}"><a href="${link('/', 'logo')}" style="color:${C.bone};text-decoration:none"><span style="color:${C.ac}">&#10010;</span> IA en santé</a></td>
    <td align="right" style="font:700 11px ${BODY};letter-spacing:.16em;text-transform:uppercase;color:${C.ac}">News IA</td>
  </tr></table>
  <h1 style="margin:22px 0 0;font:900 40px/.95 ${DISP};text-transform:uppercase;color:${C.bone}">${esc(doc.headline || doc.subject)}</h1>
  <p style="margin:12px 0 0;font:400 14px/1.4 ${BODY};color:#C9C6BF">${frDate(doc.sentAt || new Date().toISOString())}</p>
</td></tr>
<tr><td style="height:6px;background:${C.ac};font-size:0;line-height:0">&nbsp;</td></tr>
${parts.join('\n')}
<tr><td bgcolor="${C.ink}" style="background:${C.ink};padding:28px 32px">
  <p style="margin:0 0 6px;font:800 22px/1 ${DISP};text-transform:uppercase;color:${C.bone}">L’IA assiste, le clinicien décide.</p>
  <p style="margin:0 0 16px;font:400 14px/1.5 ${BODY};color:#C3CDDD">Une question, un retour d’expérience ? Les soignants de la communauté vous répondent sur le forum.</p>
  ${button(link('/forum', 'footer-forum'), 'Aller sur le forum')}
</td></tr>
<tr><td style="padding:22px 32px;font:400 12px/1.6 ${BODY};color:${C.mut}">
  Vous recevez cette lettre parce que vous êtes membre de la communauté IA en santé (ia-en-sante.fr) et avez choisi de recevoir ces contenus.
  <a href="${S}/mon-compte" style="color:${C.mut}">Choisir ce que je reçois</a> &middot; <a href="${unsub}" style="color:${C.mut}">Me désinscrire en un clic</a><br>
  IA en santé, animé par Elliacare SAS, 60 rue François 1er, 75008 Paris.
</td></tr>
</table></td></tr></table></body></html>`

  text.push('', `Choisir ce que je reçois : ${S}/mon-compte`, `Me désinscrire : ${unsub}`, 'IA en santé, animé par Elliacare SAS, 60 rue François 1er, 75008 Paris.')
  return { subject: doc.subject, preheader: doc.preheader ?? '', html, text: text.join('\n') }
}

/** Membres qui reçoivent la lettre : actifs, au moins un envoi souhaité commun, métier ciblé si précisé. */
export async function recipients(payload: Payload, doc: Newsletter) {
  const and: Where[] = [{ status: { not_equals: 'suspended' } }, { newsletter: { equals: true } }]
  const interests = (doc.audienceInterests as string[] | null)?.length ? (doc.audienceInterests as string[]) : INTERESTS.map((i) => i.value)
  and.push({ or: interests.map((i) => ({ interests: { contains: i } })) })
  if ((doc.audienceProfessions as string[] | null)?.length) and.push({ profession: { in: doc.audienceProfessions as string[] } })
  if (process.env.SMTP_HOST) and.push({ _verified: { equals: true } })
  const res = await payload.find({ collection: 'members', where: { and }, limit: 0, pagination: false, depth: 0, overrideAccess: true })
  return res.docs
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function sendNewsletter(payload: Payload, doc: Newsletter, opts: { testTo?: string } = {}) {
  if (!process.env.SMTP_HOST) throw new Error('Aucun serveur d’envoi configuré (SMTP_HOST). Renseignez-le pour envoyer la lettre.')
  const headersFor = (unsubUrl: string) => ({ 'List-Unsubscribe': `<${unsubUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' })
  if (opts.testTo) {
    const r = renderNewsletter(doc, { member: { id: 0, firstName: 'Test' } })
    await payload.sendEmail({ to: opts.testTo, subject: `[Test] ${r.subject}`, html: r.html, text: r.text })
    return { sent: 1, failed: 0 }
  }
  const list = await recipients(payload, doc)
  let sent = 0
  let failed = 0
  const pace = Number(process.env.NEWSLETTER_PACE_MS || 400)
  for (const m of list) {
    const r = renderNewsletter(doc, { member: m })
    const unsub = `${site()}/api/members/unsubscribe?m=${m.id}&t=${unsubscribeToken(m.id)}`
    try {
      await payload.sendEmail({ to: m.email, subject: r.subject, html: r.html, text: r.text, headers: headersFor(unsub) })
      sent++
    } catch (err) {
      failed++
      payload.logger.error({ err, msg: `Lettre non envoyée à ${m.id}` })
    }
    await sleep(pace)
  }
  return { sent, failed }
}
