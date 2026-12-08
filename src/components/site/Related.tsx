import React from 'react'
import { Arrow } from './ui'

type Prof = { id: number | string; name?: string; slug?: string | null } | number | string

/** Encadré latéral : métiers concernés, rejoindre, forum. */
export function SideJoin({ professions, loggedInHint = true }: { professions?: Prof[] | null; loggedInHint?: boolean }) {
  const profs = (professions ?? []).filter((p): p is { id: number; name: string; slug: string } => typeof p === 'object' && p !== null && 'name' in p)
  return (
    <>
      {profs.length > 0 && (
        <div className="panel">
          <h2>Métiers concernés</h2>
          <div className="tags">
            {profs.map((p) => (
              <a key={p.id} href={`/metiers/${p.slug}`}>
                {p.name}
              </a>
            ))}
          </div>
        </div>
      )}
      <div className="panel">
        <h2>On en parle au forum</h2>
        <p style={{ fontSize: 15, color: '#44516A' }}>Une question, un retour d’expérience ? Les soignants de la communauté y répondent.</p>
        <a className="btn b3" href="/forum">
          Aller sur le forum
          <Arrow />
        </a>
      </div>
      {loggedInHint && (
        <div className="panel">
          <h2>Chaque semaine</h2>
          <p style={{ fontSize: 15, color: '#44516A' }}>Le banc d’essai, l’astuce et l’actualité qui concernent votre métier.</p>
          <a className="btn b1" href="/rejoindre">
            Rejoindre gratuitement
            <Arrow />
          </a>
        </div>
      )}
    </>
  )
}
