'use client'

import React, { useState } from 'react'

export function Unsubscribe({ m, t }: { m: string; t: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  const go = async () => {
    setState('busy')
    try {
      const r = await fetch(`/api/members/unsubscribe?m=${encodeURIComponent(m)}&t=${encodeURIComponent(t)}`, { method: 'POST' })
      setState(r.ok ? 'done' : 'error')
    } catch {
      setState('error')
    }
  }
  if (state === 'done')
    return (
      <p className="notice ok">
        C’est fait : vous ne recevrez plus nos e-mails. Votre compte reste actif ; vous pouvez rechoisir vos envois depuis <a href="/mon-compte">votre compte</a>.
      </p>
    )
  return (
    <div className="fbox">
      <p>Confirmez-vous ne plus recevoir aucun e-mail de la communauté IA en santé (lettre News IA, vidéos, podcast, masterclass, bancs d’essai) ?</p>
      <button type="button" className="btn b3" onClick={go} disabled={state === 'busy'}>
        {state === 'busy' ? 'Un instant…' : 'Oui, me désinscrire'}
      </button>
      {state === 'error' && <p className="notice">Le lien n’est plus valable. Connectez-vous pour gérer vos envois depuis votre compte.</p>}
      <p className="hint">
        Vous pouvez aussi ne garder que certains envois depuis <a href="/mon-compte">votre compte</a>.
      </p>
    </div>
  )
}
