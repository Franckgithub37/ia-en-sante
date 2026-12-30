import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { EpisodeCover } from '../../../../components/site/Podcast'
import { SideJoin } from '../../../../components/site/Related'
import { RichText } from '../../../../components/site/RichText'
import { SpotifyPlayer } from '../../../../components/site/SpotifyPlayer'
import { Arrow, JsonLd, PageHead } from '../../../../components/site/ui'
import { frDate, getEpisode, siteUrl } from '../../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../../lib/seo'
import { SPOTIFY_SHOW_URL, spotifyId } from '../../../../lib/spotify'

type P = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const e = await getEpisode((await params).slug)
  if (!e) return {}
  return pageMeta({ title: `Podcast Santé et IA, épisode ${e.number} : ${e.title}`, short: e.title, description: e.summary ?? undefined, path: `/podcast/${e.slug}`, doc: e, image: e.cover })
}

/** Texte brut avec liens cliquables. */
function Linked({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+)/g)
  return (
    <>
      {parts.map((p, i) =>
        /^https?:\/\//.test(p) ? (
          <a key={i} href={p.replace(/[.,;]+$/, '')} target="_blank" rel="noopener nofollow">
            {p.replace(/^https?:\/\/(www\.)?/, '').replace(/[.,;]+$/, '')}
          </a>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  )
}

export default async function EpisodePage({ params }: { params: P }) {
  const e = await getEpisode((await params).slug)
  if (!e) notFound()
  const sid = spotifyId(e.spotifyUrl)
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'PodcastEpisode',
          name: e.title,
          episodeNumber: e.number,
          description: e.summary,
          datePublished: e.publishedAt ?? undefined,
          timeRequired: e.durationMinutes ? `PT${e.durationMinutes}M` : undefined,
          url: `${siteUrl()}/podcast/${e.slug}`,
          sameAs: e.spotifyUrl ? [e.spotifyUrl] : undefined,
          partOfSeries: { '@type': 'PodcastSeries', name: 'Santé et IA – Le Podcast de l’Innovation Médicale', url: `${siteUrl()}/podcast` },
          inLanguage: 'fr-FR',
        }}
      />
      <JsonLd data={breadcrumbLd([{ name: 'Podcast', path: '/podcast' }, { name: e.title, path: `/podcast/${e.slug}` }])} />
      <PageHead
        kicker={`06 · Podcast · épisode ${String(e.number).padStart(2, '0')}`}
        title={e.title}
        lead={e.summary ?? undefined}
        crumbs={[{ href: '/podcast', label: 'Podcast' }, { label: e.title }]}
      >
        <p className="pmeta">
          {e.publishedAt && <span>{frDate(e.publishedAt)}</span>}
          {e.durationMinutes && <span>{e.durationMinutes} min</span>}
          <span>Dr Lounes Bensid, radiologue</span>
        </p>
      </PageHead>
      <article className="pbody">
        <div className="cols">
          <div>
            <div className="ephero">
              <EpisodeCover n={e.number ?? 0} minutes={e.durationMinutes} big />
              <div>
                {sid ? (
                  <SpotifyPlayer id={sid.id} title={e.title} />
                ) : (
                  <p className="empty">Cet épisode n’est pas encore disponible sur Spotify.</p>
                )}
                <a className="btn b2 small" href={e.spotifyUrl || SPOTIFY_SHOW_URL} target="_blank" rel="noopener">
                  Ouvrir dans Spotify
                  <Arrow />
                </a>
              </div>
            </div>
            {e.showNotes ? (
              <div className="prose shownotes">
                <h2>Dans cet épisode</h2>
                {e.showNotes.split(/\n{2,}|\n/).filter(Boolean).map((para, i) => (
                  <p key={i}>
                    <Linked text={para} />
                  </p>
                ))}
              </div>
            ) : (
              <RichText data={e.notes} />
            )}
            {e.transcript && (
              <details className="sources" style={{ marginTop: 32 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Lire la transcription</summary>
                <p style={{ whiteSpace: 'pre-line', marginTop: 12 }}>{e.transcript}</p>
              </details>
            )}
            <p className="back">
              <a href="/podcast">← Tous les épisodes</a>
            </p>
          </div>
          <aside>
            <SideJoin professions={e.professions as never} />
          </aside>
        </div>
      </article>
    </>
  )
}
