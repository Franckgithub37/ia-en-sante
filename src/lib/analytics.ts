/**
 * Mesure d'audience Google Analytics 4 : propriété « IA en santé (ia-en-sante.fr) », compte Elliacare.
 * L'identifiant de mesure est public par nature (il figure dans le code de toute page mesurée).
 * Rien n'est envoyé sans l'accord du visiteur (voir Consent.tsx).
 */
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || 'G-52TFNPNQGJ'

const KEEP = /^(utm_[a-z_]+|gclid|categorie|page)$/

/** Adresse sans donnée personnelle : les paramètres e-mail, jeton, suite… ne partent jamais chez Google. */
export function cleanUrl(raw: string) {
  try {
    const u = new URL(raw)
    for (const k of [...u.searchParams.keys()]) if (!KEEP.test(k)) u.searchParams.delete(k)
    u.hash = ''
    return u.toString()
  } catch {
    return ''
  }
}

/** Pages dont l'adresse porte un jeton personnel : jamais mesurées. */
const PRIVATE = /^\/(reinitialiser|confirmer|mot-de-passe-oublie|mon-compte|lettres|forum\/sso)(\/|$)/

/** Le site public seulement (ni version locale, ni préversion), hors pages privées. */
export const isMeasured = () => typeof window !== 'undefined' && window.location.hostname === 'ia-en-sante.fr' && !PRIVATE.test(window.location.pathname)

/** Événement GA4, ignoré tant que la mesure d'audience n'est pas acceptée. */
export function track(name: string, params: Record<string, string | number | undefined> = {}) {
  const w = window as unknown as { __iaesAudience?: boolean; gtag?: (...a: unknown[]) => void }
  if (w.__iaesAudience) w.gtag?.('event', name, params)
}
