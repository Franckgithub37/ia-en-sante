import React from 'react'
import { Arrow } from './ui'

/** Encart « réservé aux membres » : inscription gratuite ou connexion, retour à la page ensuite. */
export function MembersWall({ title, text, next, items }: { title: string; text: string; next: string; items?: string[] }) {
  const suite = `?suite=${encodeURIComponent(next)}`
  return (
    <div className="wall">
      <span className="wl-lock" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="26" height="26">
          <rect x="4.5" y="10.5" width="15" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" fill="none" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
      {items && items.length > 0 && (
        <ul>
          {items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      )}
      <div className="wl-acts">
        <a className="btn b1" href={`/rejoindre${suite}`}>
          Rejoindre gratuitement
          <Arrow />
        </a>
        <a className="btn b2" href={`/connexion${suite}`}>
          J’ai déjà un compte
        </a>
      </div>
      <p className="wl-note">Gratuit, sans engagement. Votre adresse ne sert qu’à la communauté et à la lettre si vous la demandez.</p>
    </div>
  )
}
