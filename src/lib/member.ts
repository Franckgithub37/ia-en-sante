import { headers } from 'next/headers'
import type { Member } from '../payload-types'
import { getClient } from './payload'

/** Membre connecté (ou null). */
export async function getMember(): Promise<Member | null> {
  try {
    const { user } = await (await getClient()).auth({ headers: await headers() })
    return user && user.collection === 'members' ? (user as unknown as Member) : null
  } catch {
    return null
  }
}

/** Transforme un lien YouTube ou Vimeo en lien d'intégration (lecteur sans cookie pour YouTube). */
export function embedUrl(url?: string | null): string | null {
  if (!url) return null
  const yt = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(url)
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`
  const vimeo = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url)
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}?dnt=1`
  return url
}
