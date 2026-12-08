'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Mesure de l'activité d'un membre connecté qui l'a acceptée :
 * une ligne par page vue, temps actif (onglet visible) envoyé toutes les 15 secondes.
 */
export function Tracker({ enabled }: { enabled: boolean }) {
  const pathname = usePathname()
  useEffect(() => {
    if (!enabled) return
    let id: number | string | null = null
    let seconds = 0
    let last = Date.now()
    let visible = document.visibilityState === 'visible'
    const device = window.matchMedia('(max-width: 700px)').matches ? 'mobile' : window.matchMedia('(max-width: 1100px) and (pointer: coarse)').matches ? 'tablette' : 'ordinateur'
    const post = (body: object, keepalive = false) =>
      fetch('/api/activity/track', { method: 'POST', credentials: 'include', keepalive, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    post({ path: pathname, referrer: document.referrer || undefined, device })
      .then((r) => r.json())
      .then((j: { id?: number }) => { id = j.id ?? null })
      .catch(() => {})
    const tick = () => {
      const now = Date.now()
      if (visible) seconds += Math.round((now - last) / 1000)
      last = now
    }
    const flush = (keepalive = false) => { tick(); if (id) post({ id, seconds }, keepalive).catch(() => {}) }
    const iv = window.setInterval(() => flush(), 15000)
    const onVis = () => { tick(); visible = document.visibilityState === 'visible'; if (!visible) flush(true) }
    document.addEventListener('visibilitychange', onVis)
    return () => { clearInterval(iv); document.removeEventListener('visibilitychange', onVis); flush(true) }
  }, [pathname, enabled])
  return null
}
