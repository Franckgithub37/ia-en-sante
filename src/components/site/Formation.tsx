import React from 'react'
import { Arrow } from './ui'

const FORMATION_URL = 'https://www.elliacare.com/toutes-nos-formations'
const link = (medium: string) => `${FORMATION_URL}?utm_source=ia-en-sante&utm_medium=${medium}`

type Prof = { id: number | string; name?: string; slug?: string | null } | number | string

const PATHS: Record<string, React.ReactNode> = {
  // stéthoscope
  'medecins-generalistes': (
    <>
      <path d="M11 6v11a9 9 0 0 0 18 0V6" />
      <path d="M11 6h3M29 6h-3M20 26v4a8 8 0 0 0 16 0v-4" />
      <circle cx="36" cy="21" r="5" />
    </>
  ),
  // tracé cardiaque dans un cœur
  'medecins-specialistes': (
    <>
      <path d="M24 41S6 31 6 18a9.500 9.500 0 0 1 18-4 9.500 9.500 0 0 1 18 4c0 13-18 23-18 23Z" />
      <path d="M9 24h9l3-7 5 13 3-6h10" />
    </>
  ),
  // maison et croix : soins à domicile
  'infirmiers-liberaux': (
    <>
      <path d="M6 22 24 7l18 15M11 19v22h26V19" />
      <path d="M24 23v12M18 29h12" />
    </>
  ),
  // hôpital
  'infirmiers-hospitaliers': (
    <>
      <path d="M9 42V8h30v34M4 42h40M19 42v-9h10v9" />
      <path d="M24 13v11M18.500 18.500h11" />
    </>
  ),
  // gélule
  pharmaciens: (
    <>
      <rect x="4" y="17" width="40" height="15" rx="7.500" transform="rotate(-40 24 24.500)" />
      <path d="m19 19 10 11.500" />
    </>
  ),
  // silhouette en mouvement
  kinesitherapeutes: (
    <>
      <circle cx="29" cy="9" r="4.500" />
      <path d="m10 20 10-5 8 4 4 8h9M24 18l-4 12 9 6-2 9M20 30l-6 8H6" />
    </>
  ),
  // équipe
  'cadres-de-sante': (
    <>
      <circle cx="24" cy="14" r="6.500" />
      <path d="M13 40v-6a11 11 0 0 1 22 0v6" />
      <circle cx="9" cy="21" r="4" />
      <circle cx="39" cy="21" r="4" />
      <path d="M3 37v-2a7 7 0 0 1 8-7M45 37v-2a7 7 0 0 0-8-7" />
    </>
  ),
  // toque d’étudiant
  'etudiants-en-sante': (
    <>
      <path d="M3 18 24 9l21 9-21 9Z" />
      <path d="M12 23v10c7 6 17 6 24 0V23M45 18v13" />
    </>
  ),
}

export function ProfIcon({ slug }: { slug?: string | null }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[slug ?? ''] ?? PATHS['medecins-generalistes']}
    </svg>
  )
}

/** Encart latéral d’un article : les métiers concernés et le test gratuit chez Elliacare. */
export function FormationSide({ professions }: { professions?: Prof[] | null }) {
  const profs = (professions ?? []).filter((p): p is { id: number; name: string; slug: string } => typeof p === 'object' && p !== null && 'name' in p)
  return (
    <div className={`fside${profs.length === 1 ? ' one' : ''}`}>
      <figure className="fvisu">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/formation-medecin.jpg" alt="Un médecin suit une formation en ligne à son cabinet" width={900} height={506} loading="lazy" />
        <figcaption>Illustration générée par IA</figcaption>
      </figure>
      {profs.length > 0 && (
        <ul className="fprofs" aria-label="Métiers concernés">
          {profs.slice(0, 8).map((p) => (
            <li key={p.id}>
              <a href={`/metiers/${p.slug}`}>
                <ProfIcon slug={p.slug} />
                <span>{p.name}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="ftitle">
        Se former à l’IA <em>en santé</em>
      </p>
      <p className="ftext">Des formations courtes, conçues par et pour les soignants.</p>
      <a className="btn b1" href={link('article-cote')} rel="noopener" target="_blank">
        Tester gratuitement
        <Arrow />
      </a>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="flogo" src="/img/elliacare.png" alt="Elliacare" width={116} height={46} loading="lazy" />
    </div>
  )
}

/** Grand bandeau de bas de page. */
export function FormationBand({ text, url }: { text?: string | null; url?: string | null }) {
  const lead = (text || 'Elliacare propose des formations courtes à l’IA, conçues par et pour les soignants. Organisme certifié Qualiopi.')
    .replace(/^Pour aller plus loin,\s*/i, '')
    .replace(/^./, (c) => c.toUpperCase())
  return (
    <aside className="fband" id="elliacare" aria-label="Se former avec Elliacare">
      <div className="fcta">
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/formation.jpg" alt="Une infirmière suit une formation courte sur tablette pendant sa pause" width={1024} height={768} loading="lazy" />
          <figcaption>Illustration générée par IA</figcaption>
        </figure>
        <div className="fbody">
          <span className="fchip">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/elliacare.png" alt="Elliacare" width={136} height={54} loading="lazy" />
          </span>
          <h2>
            Pour aller <em>plus loin</em>
          </h2>
          <p>{lead}</p>
          <ul>
            <li>Formation 100 % en ligne</li>
            <li>Cas d’usage concrets</li>
            <li>Test de positionnement</li>
            <li>Libéraux et hospitaliers</li>
          </ul>
          <div className="factions">
            <a className="btn b1" href={link('bandeau')} rel="noopener" target="_blank">
              Tester gratuitement
              <Arrow />
            </a>
            <a className="btn b2" href={url || 'https://www.elliacare.com'} rel="noopener" target="_blank">
              Découvrir Elliacare
              <Arrow />
            </a>
          </div>
        </div>
      </div>
    </aside>
  )
}
