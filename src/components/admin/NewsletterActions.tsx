'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import React, { useEffect, useState } from 'react'

const box: React.CSSProperties = { border: '1px solid var(--theme-elevation-150)', padding: 16, marginBottom: 24, borderRadius: 6, background: 'var(--theme-elevation-50)' }
const btn: React.CSSProperties = { padding: '9px 14px', borderRadius: 4, border: '1px solid var(--theme-elevation-300)', background: 'var(--theme-elevation-0)', cursor: 'pointer', fontWeight: 600 }
const primary: React.CSSProperties = { ...btn, background: '#FF7A1A', borderColor: '#FF7A1A', color: '#1A0E00' }

export function NewsletterActions() {
  const { id } = useDocumentInfo()
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [audience, setAudience] = useState<{ count: number; smtp: boolean } | null>(null)
  const [show, setShow] = useState(true)
  const [stamp, setStamp] = useState(0)

  useEffect(() => {
    if (!id) return
    fetch(`/api/newsletters/${id}/audience`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => (typeof d.count === 'number' ? setAudience(d) : null))
      .catch(() => null)
  }, [id, stamp])

  if (!id)
    return <div style={box}>Enregistrez d’abord la lettre (un objet suffit) : vous pourrez ensuite la remplir avec les nouveautés, la prévisualiser et vous l’envoyer en test.</div>

  const call = async (path: string, done: (d: Record<string, unknown>) => string, reload = false) => {
    setBusy(true)
    setMsg(null)
    try {
      const r = await fetch(`/api/newsletters/${id}/${path}`, { method: 'POST', credentials: 'include' })
      const d = await r.json()
      if (!r.ok) throw new Error(String(d.error || r.status))
      setMsg(done(d))
      if (reload) window.location.reload()
      setStamp(Date.now())
    } catch (e) {
      setMsg(`Impossible : ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={box}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <button type="button" style={btn} disabled={busy} onClick={() => call('fill', () => 'Lettre remplie avec les nouveautés.', true)}>
          Remplir avec les nouveautés
        </button>
        <button type="button" style={btn} onClick={() => setShow((s) => !s)}>
          {show ? 'Masquer l’aperçu' : 'Voir l’aperçu'}
        </button>
        <a style={{ ...btn, textDecoration: 'none', color: 'inherit' }} href={`/lettres/${id}?apercu=1`} target="_blank" rel="noopener">
          Ouvrir l’aperçu en grand
        </a>
        <button type="button" style={btn} disabled={busy} onClick={() => call('test', (d) => `Test envoyé à ${d.to}.`)}>
          M’envoyer un test
        </button>
        <button
          type="button"
          style={primary}
          disabled={busy}
          onClick={() => {
            const n = audience?.count ?? 0
            if (window.confirm(`Envoyer cette lettre à ${n} membre${n > 1 ? 's' : ''} ? L’envoi ne pourra pas être annulé.`)) call('send', () => 'Envoi lancé. L’état passe à « Envoyée » à la fin.', true)
          }}
        >
          Envoyer aux membres
        </button>
      </div>
      <p style={{ margin: '12px 0 0', fontSize: 13 }}>
        {audience ? `${audience.count} destinataire${audience.count > 1 ? 's' : ''} selon les réglages de l’onglet « Destinataires » (enregistrez pour mettre à jour).` : 'Calcul des destinataires…'}
        {audience && !audience.smtp ? ' Aucun serveur d’envoi n’est encore configuré : test et envoi indisponibles.' : ''}
      </p>
      {msg && <p style={{ margin: '8px 0 0', fontWeight: 600 }}>{msg}</p>}
      {show && (
        <iframe
          key={stamp}
          title="Aperçu de la lettre"
          src={`/lettres/${id}?apercu=1&t=${stamp}`}
          style={{ width: '100%', height: 900, border: '1px solid var(--theme-elevation-150)', marginTop: 16, background: '#E9EEF5' }}
        />
      )}
    </div>
  )
}
