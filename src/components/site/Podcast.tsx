import React from 'react'
import { Mark } from './ui'

/** Pochette d'épisode dessinée en CSS : numéro géant, onde orange, signature du site. */
export function EpisodeCover({ n, minutes, big = false }: { n: number; minutes?: number | null; big?: boolean }) {
  const bars = 28
  return (
    <span className={`epcov${big ? ' big' : ''}`} aria-hidden="true" style={{ ['--k' as string]: n % 5 }}>
      <span className="ec-top">
        <Mark />
        <span>Santé et IA</span>
      </span>
      <span className="ec-n">
        <small>Ép.</small>
        {String(n).padStart(2, '0')}
      </span>
      <span className="ec-wave">
        {Array.from({ length: bars }).map((_, i) => {
          const h = 18 + Math.round(78 * Math.abs(Math.sin((i + n * 3) * 0.55) * Math.cos(i * 0.23 + n)))
          return <i key={i} style={{ ['--h' as string]: h, ['--o' as string]: ((i * 37 + n * 11) % 10) / 10 }} />
        })}
      </span>
      {minutes ? <span className="ec-min">{minutes} min</span> : null}
    </span>
  )
}

/** Visuel du podcast (accueil et page Podcast) : photo noir et blanc, titrage du site, onde animée. */
export function PodcastArt({ count }: { count?: number }) {
  return (
    <figure className="podart" aria-label="Santé et IA, le podcast de l’innovation médicale, sur Spotify">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/podcast.jpg" alt="" loading="lazy" width={1100} height={733} />
      <span className="pa-shade" />
      <span className="pa-top">
        <span className="pa-kick">
          <Mark /> Le podcast
        </span>
        <span className="pa-spot">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="12" cy="12" r="12" fill="#1ED760" />
            <path d="M6.2 9.3c3.9-1.2 8.3-.8 11.6 1.1M7 12.4c3.2-.9 6.6-.6 9.4 1M7.8 15.3c2.5-.6 5-.4 7.2.8" stroke="#0E0E0E" strokeWidth="1.7" strokeLinecap="round" fill="none" />
          </svg>
          Sur Spotify
        </span>
      </span>
      <span className="pa-title">
        <span>Santé</span>
        <span className="o">et IA</span>
      </span>
      <span className="pa-sub">L’innovation médicale décryptée{count ? ` · ${count} épisodes` : ''}</span>
      <span className="pa-wave" id="wave">
        {Array.from({ length: 64 }).map((_, i) => {
          const h = 14 + Math.round(84 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.13 + 1.2)))
          return <i key={i} style={{ ['--h' as string]: h, ['--s' as string]: (0.5 + ((i * 37) % 9) / 10).toFixed(2), ['--o' as string]: (((i * 53) % 10) / 10).toFixed(2) }} />
        })}
      </span>
    </figure>
  )
}
