/**
 * Spotify : identifiants, lecteur intégré et lecture des informations publiques d'un épisode
 * (titre, date, durée) depuis la page d'intégration, pour remplir la fiche automatiquement.
 */

export const SPOTIFY_SHOW_URL = 'https://open.spotify.com/show/5HcecevdIxXfdsXTIg91Wf'

export function spotifyId(url?: string | null): { type: 'episode' | 'show'; id: string } | null {
  if (!url) return null
  const m = /open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(episode|show)\/([A-Za-z0-9]{22})/.exec(url)
  return m ? { type: m[1] as 'episode' | 'show', id: m[2] } : null
}

export type SpotifyEpisodeInfo = { title: string; publishedAt?: string; durationMinutes?: number }

export async function fetchSpotifyEpisode(url: string): Promise<SpotifyEpisodeInfo | null> {
  const ref = spotifyId(url)
  if (!ref || ref.type !== 'episode') return null
  try {
    const res = await fetch(`https://open.spotify.com/embed/episode/${ref.id}`, {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; IA-en-sante/1.0)' },
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) return null
    const html = await res.text()
    const m = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html)
    if (!m) return null
    const entity = JSON.parse(m[1])?.props?.pageProps?.state?.data?.entity
    if (!entity?.title) return null
    return {
      title: String(entity.title),
      publishedAt: entity.releaseDate?.isoString,
      durationMinutes: entity.duration ? Math.max(1, Math.round(Number(entity.duration) / 60000)) : undefined,
    }
  } catch {
    return null
  }
}
