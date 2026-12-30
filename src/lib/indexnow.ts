import { siteUrl } from './payload-url'

/** Clé IndexNow : publique, servie par /6fcedaa8617a6bf98519845431849638.txt. */
const KEY = '6fcedaa8617a6bf98519845431849638'

/** Signale une page publiée ou modifiée à Bing et aux moteurs partenaires (Google n'utilise pas IndexNow). */
export function pingIndexNow(paths: string[]) {
  if (process.env.SITE_INDEXABLE !== 'true' || process.env.NODE_ENV !== 'production') return
  const base = siteUrl()
  void fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(base).host, key: KEY, keyLocation: `${base}/${KEY}.txt`, urlList: paths.map((p) => base + p) }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => {})
}
