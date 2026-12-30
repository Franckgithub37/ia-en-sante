import type { Metadata } from 'next'
import React from 'react'
import { EpisodeCover, PodcastArt } from '../../../components/site/Podcast'
import { SpotifyPlayer } from '../../../components/site/SpotifyPlayer'
import { Arrow, JsonLd, PageHead } from '../../../components/site/ui'
import { frDate, listEpisodes, siteUrl } from '../../../lib/payload'
import { PODCAST_RSS_URL } from '../../../lib/podcast-sync'
import { breadcrumbLd, pageMeta } from '../../../lib/seo'
import { SPOTIFY_SHOW_URL, spotifyId } from '../../../lib/spotify'

export const metadata: Metadata = pageMeta({
  short: 'Podcast Santé et IA pour les soignants',
  title: 'Podcast Santé et IA : l’innovation médicale décryptée pour les soignants',
  description:
    'Le podcast Santé et IA d’Elliacare : une annonce, un outil ou une notion d’IA en santé expliqués aux soignants, avec les sources. Les 15 derniers épisodes, à écouter ici.',
  path: '/podcast',
})

export default async function PodcastPage() {
  const eps = await listEpisodes(undefined, 15)
  const [first, ...rest] = eps
  const firstId = spotifyId(first?.spotifyUrl)
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'PodcastSeries',
          name: 'Santé et IA – Le Podcast de l’Innovation Médicale',
          url: `${siteUrl()}/podcast`,
          inLanguage: 'fr-FR',
          webFeed: PODCAST_RSS_URL,
          sameAs: [SPOTIFY_SHOW_URL],
          author: { '@type': 'Person', name: 'Dr Lounes Bensid' },
          publisher: { '@type': 'Organization', name: 'Elliacare', url: 'https://www.elliacare.com' },
        }}
      />
      <JsonLd data={breadcrumbLd([{ name: 'Podcast', path: '/podcast' }])} />
      <PageHead
        kicker="06 · Podcast"
        title="Santé et IA,"
        em="l’innovation médicale décryptée."
        lead="Une annonce, un outil ou une notion d’IA en santé expliqués aux soignants, sources à l’appui. Des épisodes courts, à écouter ici sans quitter le site."
        crumbs={[{ label: 'Podcast' }]}
      />

      {first ? (
        <section className="pbody pod tint">
          <div className="pfeat">
            <PodcastArt count={eps.length} />
            <div className="pf-txt">
              <p className="kick">
                <b>Dernier épisode</b> · {frDate(first.publishedAt)}
                {first.durationMinutes ? ` · ${first.durationMinutes} min` : ''}
              </p>
              <h2 className="pf-h">
                <a href={`/podcast/${first.slug}`}>{first.title}</a>
              </h2>
              {first.summary && <p className="lede">{first.summary}</p>}
              {firstId ? <SpotifyPlayer id={firstId.id} title={first.title} /> : null}
              <p className="pf-by">
                Un podcast du Dr Lounes Bensid, radiologue et cofondateur d’Elliacare. <a href={`/podcast/${first.slug}`}>Lire la description et les sources</a>
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section className="pbody">
          <p className="empty">Les épisodes arrivent : ils sont repris automatiquement de Spotify.</p>
        </section>
      )}

      {rest.length > 0 && (
        <section className="pbody t-white">
          <div className="eph">
            <h2 className="h m">Les épisodes précédents</h2>
            <a className="btn b2" href={SPOTIFY_SHOW_URL} target="_blank" rel="noopener">
              Tous les épisodes sur Spotify
              <Arrow />
            </a>
          </div>
          <ul className="epgrid">
            {rest.map((e) => {
              const sid = spotifyId(e.spotifyUrl)
              return (
                <li key={e.id} className="epcard">
                  <a href={`/podcast/${e.slug}`} className="ec-link" tabIndex={-1} aria-hidden="true">
                    <EpisodeCover n={e.number ?? 0} minutes={e.durationMinutes} />
                  </a>
                  <p className="ec-meta">
                    {frDate(e.publishedAt)}
                    {e.durationMinutes ? ` · ${e.durationMinutes} min` : ''}
                  </p>
                  <h3>
                    <a href={`/podcast/${e.slug}`}>{e.title}</a>
                  </h3>
                  {e.summary && <p className="ec-sum">{e.summary}</p>}
                  {sid ? <SpotifyPlayer id={sid.id} title={e.title} compact /> : null}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </>
  )
}
