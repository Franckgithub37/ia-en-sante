import React from 'react'
import { Arrow, Mark } from './ui'

const RUBRIQUES = [
  { n: '01', href: '/bancs-essai', label: 'Bancs d’essai', short: 'Bancs d’essai' },
  { n: '02', href: '/forum', label: 'Forum', short: 'Forum' },
  { n: '03', href: '/videos', label: 'Vidéos d’astuces', short: 'Vidéos' },
  { n: '04', href: '/actualites', label: 'Actualités', short: 'Actualités' },
  { n: '05', href: '/masterclass', label: 'Masterclass', short: 'Masterclass' },
  { n: '06', href: '/podcast', label: 'Podcast', short: 'Podcast' },
]

export function Header({ loggedIn, professions }: { loggedIn: boolean; professions: { name: string; slug?: string | null }[] }) {
  return (
    <>
      <a className="skip" href="#contenu">
        Aller au contenu
      </a>
      <div className="bar0" id="bar0" aria-hidden="true" />
      <header className="top" id="top">
        <a className="logo" href="/" aria-label="IA en santé, accueil">
          <Mark />
          IA en santé
        </a>
        <nav className="nav" aria-label="Rubriques">
          {RUBRIQUES.map((r) => (
            <a key={r.href} href={r.href}>
              {r.short}
            </a>
          ))}
        </nav>
        <div className="acts">
          {loggedIn ? (
            <a className="btn b2 join" href="/mon-compte">
              Mon compte
            </a>
          ) : (
            <>
              <a className="login" href="/connexion">
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2.2" />
                  <path d="M4 21c1.2-4.2 4.3-6.2 8-6.2s6.8 2 8 6.2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                <span>Connexion</span>
              </a>
              <a className="btn b1 join" href="/rejoindre">
                Rejoindre
              </a>
            </>
          )}
          <button className="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu">
            Menu<i aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="scrim" id="scrim" />
      {/* inert est retiré par le script quand le menu s'ouvre */}
      <nav className="menu" id="menu" aria-label="Menu principal" {...{ inert: true }}>
        <div className="mtop">
          <a className="logo" href="/">
            <Mark />
            IA en santé
          </a>
          <button className="x" id="close" type="button">
            Fermer<i aria-hidden="true" />
          </button>
        </div>
        <div className="mgrid">
          <ul className="mbig">
            {RUBRIQUES.map((r, i) => (
              <li key={r.href} style={{ ['--i' as string]: i }}>
                <a href={r.href}>
                  <span>{r.n}</span>
                  {r.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mside">
            <div>
              <h2>Par métier</h2>
              <ul>
                {professions.slice(0, 6).map((p) => (
                  <li key={p.slug ?? p.name}>
                    <a href={`/metiers/${p.slug}`}>{p.name}</a>
                  </li>
                ))}
                <li>
                  <a href="/metiers">Tous les métiers</a>
                </li>
              </ul>
            </div>
            <div>
              <h2>La communauté</h2>
              <ul>
                <li>
                  <a href={loggedIn ? '/mon-compte' : '/connexion'}>{loggedIn ? 'Mon compte' : 'Se connecter'}</a>
                </li>
                <li>
                  <a href="/charte">La charte</a>
                </li>
                <li>
                  <a href="/#faq">Questions fréquentes</a>
                </li>
                <li>
                  <a href="/#elliacare">Se former avec Elliacare</a>
                </li>
              </ul>
            </div>
            {!loggedIn && (
              <div className="cta">
                <a className="btn b1" href="/rejoindre">
                  Rejoindre gratuitement
                  <Arrow />
                </a>
                <a className="btn b2" href="/connexion">
                  Se connecter
                </a>
              </div>
            )}
          </div>
        </div>
      </nav>
    </>
  )
}

export function Footer({
  elliacare,
  publisher,
  loggedIn,
}: {
  elliacare?: { text?: string | null; url?: string | null } | null
  publisher?: { name?: string | null; address?: string | null } | null
  loggedIn: boolean
}) {
  const url = elliacare?.url || 'https://www.elliacare.com'
  return (
    <>
      <aside className="ec t-white" id="elliacare" aria-label="Se former avec Elliacare">
        <div className="w">
          <div className="l">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/elliacare.png" alt="Elliacare" width={110} height={44} loading="lazy" />
            <p>{elliacare?.text}</p>
          </div>
          <nav aria-label="Formations Elliacare">
            <a href={url} rel="noopener">
              Micro-modules d’1 h 30
            </a>
            <a href={url} rel="noopener">
              Formations DPC en classe virtuelle
            </a>
            <a href={url} rel="noopener">
              Établissements et conseil
            </a>
          </nav>
        </div>
      </aside>
      <footer>
        <div className="wm" id="wm" aria-hidden="true">
          IA en sant<b>é</b>
        </div>
        <div className="fr">
          <span>
            © {new Date().getFullYear()} IA en santé, une communauté animée par {publisher?.name ?? 'Elliacare'}
            {publisher?.address ? ` · ${publisher.address}` : ''}
          </span>
          <nav aria-label="Pied de page">
            <a href="/charte">Charte</a>
            <a href="/regles-du-forum">Règles du forum</a>
            <a href="/mentions-legales">Mentions légales</a>
            <a href="/confidentialite">Confidentialité</a>
            <a href="/cookies" data-consent-open="">
              Cookies
            </a>
            <a href="/plan-du-site">Plan du site</a>
          </nav>
        </div>
      </footer>
      {!loggedIn && (
        <a className="dock" id="dock" href="/rejoindre">
          Rejoindre gratuitement
          <Arrow />
        </a>
      )}
    </>
  )
}
