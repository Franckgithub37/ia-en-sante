'use client'

import React, { useState } from 'react'
import { track } from '../../lib/analytics'

/**
 * Lecteur Spotify intégré, chargé seulement au clic : rien n'est demandé à Spotify
 * (ni cookie, ni requête) tant que le visiteur n'a pas choisi d'écouter.
 */
export function SpotifyPlayer({ id, title, compact = false }: { id: string; title: string; compact?: boolean }) {
  const [on, setOn] = useState(false)
  if (on)
    return (
      <div className={`spot on${compact ? ' compact' : ''}`}>
        <iframe
          src={`https://open.spotify.com/embed/episode/${id}?utm_source=generator&theme=0`}
          title={`Écouter sur le lecteur Spotify : ${title}`}
          width="100%"
          height={compact ? 152 : 232}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      </div>
    )
  return (
    <div className={`spot${compact ? ' compact' : ''}`}>
      <button type="button" className="play" onClick={() => { setOn(true); track('lecture_podcast', { episode: title.slice(0, 100) }) }} aria-label={`Écouter ici : ${title}`}>
        <span className="pi" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />
          </svg>
        </span>
        <span>Écouter ici</span>
      </button>
      <p className="spnote">Le lecteur Spotify s’ouvre sur cette page. Spotify peut alors déposer ses propres cookies.</p>
    </div>
  )
}
