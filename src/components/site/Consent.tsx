'use client'

import { useCallback, useEffect, useState } from 'react'
import { GA4_ID, cleanUrl, isMeasured, track } from '../../lib/analytics'

/**
 * Bandeau de consentement (recommandations CNIL) :
 * - « Tout refuser » aussi visible que « Tout accepter » ;
 * - aucun traceur de mesure chargé avant l'accord ;
 * - choix conservé 6 mois, modifiable à tout moment (lien « Cookies » du pied de page).
 * Catégories : mesure d'audience (Google Tag Manager / GA4) et suivi marketing (HubSpot).
 */

type Choice = { analytics: boolean; marketing: boolean; at: number }
const KEY = 'iaes_consent'
const SIX_MONTHS = 1000 * 60 * 60 * 24 * 182

const read = (): Choice | null => {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const c = JSON.parse(raw) as Choice
    return Date.now() - c.at < SIX_MONTHS ? c : null
  } catch {
    return null
  }
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    _hsq?: unknown[]
  }
}

const loaded = new Set<string>()
const inject = (id: string, src: string) => {
  if (loaded.has(id) || document.getElementById(id)) return
  loaded.add(id)
  const s = document.createElement('script')
  s.id = id
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

function apply(c: Choice) {
  const gtm = isMeasured() ? process.env.NEXT_PUBLIC_GTM_ID : ''
  const ga4 = isMeasured() ? GA4_ID : ''
  const hs = process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID
  window.dataLayer = window.dataLayer || []
  window.gtag = window.gtag || function gtag() { window.dataLayer!.push(arguments) } // eslint-disable-line prefer-rest-params
  window.gtag('consent', 'update', {
    analytics_storage: c.analytics ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  ;(window as unknown as { __iaesAudience?: boolean }).__iaesAudience = c.analytics && Boolean(gtm || ga4)
  if (c.analytics) {
    if (gtm) {
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
      inject('gtm', `https://www.googletagmanager.com/gtm.js?id=${gtm}`)
    } else if (ga4) {
      // Adresses nettoyées avant tout envoi : ni e-mail, ni jeton de compte
      // (Google relit la barre d'adresse : l'e-mail en est donc retiré, pas seulement du réglage)
      const here = new URL(window.location.href)
      if (here.searchParams.has('email')) {
        here.searchParams.delete('email')
        window.history.replaceState(window.history.state, '', here)
      }
      const page_location = cleanUrl(window.location.href)
      const page_referrer = cleanUrl(document.referrer)
      window.gtag('js', new Date())
      window.gtag('set', { page_location, page_referrer })
      window.gtag('config', ga4, {
        page_location,
        page_referrer,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_expires: 60 * 60 * 24 * 390, // 13 mois, sans prolongation (CNIL)
        cookie_update: false,
      })
      inject('ga4', `https://www.googletagmanager.com/gtag/js?id=${ga4}`)
    }
  }
  if (c.marketing && hs) inject('hs-script-loader', `https://${process.env.NEXT_PUBLIC_HUBSPOT_SCRIPT_HOST || 'js-eu1.hs-scripts.com'}/${hs}.js`)
}

export function Consent() {
  const [open, setOpen] = useState(false)
  const [details, setDetails] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)

  useEffect(() => {
    const c = read()
    if (c) apply(c)
    else setOpen(true)
    const reopen = (e: Event) => {
      const a = (e.target as Element)?.closest?.('[data-consent-open]')
      if (!a) return
      e.preventDefault()
      const cur = read()
      setAnalytics(Boolean(cur?.analytics))
      setMarketing(Boolean(cur?.marketing))
      setDetails(true)
      setOpen(true)
    }
    const onClick = (e: Event) => {
      const a = (e.target as Element)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (a && /(^|\.)elliacare\.com$/.test(a.hostname)) track('clic_elliacare', { lien: a.textContent?.trim().slice(0, 60), page: window.location.pathname })
    }
    const onPlay = (e: Event) => {
      const v = e.target as HTMLVideoElement
      if (v.tagName === 'VIDEO' && v.controls && !v.dataset.lu) {
        v.dataset.lu = '1'
        track('lecture_video', { page: window.location.pathname })
      }
    }
    document.addEventListener('click', reopen)
    document.addEventListener('click', onClick)
    document.addEventListener('play', onPlay, true)
    return () => {
      document.removeEventListener('click', reopen)
      document.removeEventListener('click', onClick)
      document.removeEventListener('play', onPlay, true)
    }
  }, [])

  const save = useCallback((c: Omit<Choice, 'at'>) => {
    const choice = { ...c, at: Date.now() }
    try { localStorage.setItem(KEY, JSON.stringify(choice)) } catch { /* navigation privée */ }
    document.cookie = `${KEY}=${c.analytics ? 'a1' : 'a0'}${c.marketing ? 'm1' : 'm0'};path=/;max-age=${60 * 60 * 24 * 182};samesite=lax`
    apply(choice)
    setOpen(false)
  }, [])

  if (!open) return null
  return (
    <div className="consent" role="dialog" aria-modal="false" aria-labelledby="consent-t" data-no-dock="">
      <p id="consent-t" className="consent-t">Vos choix sur ce site</p>
      <p>
        Nous mesurons l’audience pour savoir quels contenus sont utiles, et seulement si vous l’acceptez. Aucune publicité.{' '}
        <a href="/cookies">En savoir plus</a>
      </p>
      {details && (
        <div className="consent-d">
          <label>
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} /> Mesure d’audience (Google Analytics)
          </label>
          <label>
            <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} /> Suivi des lettres et des formulaires (HubSpot)
          </label>
        </div>
      )}
      <div className="consent-b">
        <button type="button" className="btn b2" onClick={() => save({ analytics: false, marketing: false })}>
          Tout refuser
        </button>
        {details ? (
          <button type="button" className="btn b2" onClick={() => save({ analytics, marketing })}>
            Enregistrer mes choix
          </button>
        ) : (
          <button type="button" className="btn b2" onClick={() => setDetails(true)}>
            Personnaliser
          </button>
        )}
        <button type="button" className="btn b1" onClick={() => save({ analytics: true, marketing: true })}>
          Tout accepter
        </button>
      </div>
    </div>
  )
}
