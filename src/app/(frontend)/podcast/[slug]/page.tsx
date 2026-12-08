import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { SideJoin } from '../../../../components/site/Related'
import { RichText } from '../../../../components/site/RichText'
import { JsonLd, PageHead } from '../../../../components/site/ui'
import { embedUrl } from '../../../../lib/member'
import { frDate, getEpisode, mediaSrc, siteUrl } from '../../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../../lib/seo'

type P = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const e = await getEpisode((await params).slug)
  if (!e) return {}
  return pageMeta({ title: `Podcast #${e.number} : ${e.title}`, description: e.summary, path: `/podcast/${e.slug}`, doc: e, image: e.cover })
}

export default async function EpisodePage({ params }: { params: P }) {
  const e = await getEpisode((await params).slug)
  if (!e) notFound()
  const file = mediaSrc(e.audioFile)
  const isAudioUrl = e.audioUrl && /\.(mp3|m4a|ogg)(\?|$)/i.test(e.audioUrl)
  const embed = e.audioUrl && !isAudioUrl ? embedUrl(e.audioUrl) : null
  const audio = file?.src ?? (isAudioUrl ? e.audioUrl : null)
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
          url: `${siteUrl()}/podcast/${e.slug}`,
          associatedMedia: audio ? { '@type': 'MediaObject', contentUrl: audio.startsWith('http') ? audio : `${siteUrl()}${audio}` } : undefined,
          partOfSeries: { '@type': 'PodcastSeries', name: 'IA en santé, le podcast', url: `${siteUrl()}/podcast` },
          inLanguage: 'fr-FR',
        }}
      />
      <JsonLd data={breadcrumbLd([{ name: 'Podcast', path: '/podcast' }, { name: e.title, path: `/podcast/${e.slug}` }])} />
      <PageHead kicker={`06 · Podcast · épisode ${String(e.number).padStart(2, '0')}`} title={e.title} lead={e.summary} crumbs={[{ href: '/podcast', label: 'Podcast' }, { label: e.title }]}>
        <p className="pmeta">
          {e.guestName && (
            <span>
              Avec <b>{e.guestName}</b>
              {e.guestRole ? `, ${e.guestRole}` : ''}
            </span>
          )}
          {e.publishedAt && <span>{frDate(e.publishedAt)}</span>}
          {e.durationMinutes && <span>{e.durationMinutes} min</span>}
        </p>
      </PageHead>
      <article className="pbody">
        <div className="cols">
          <div>
            {e.comingSoon ? (
              <p className="empty" style={{ marginBottom: 28 }}>
                Cet épisode est en préparation. <a href="/rejoindre">Inscrivez-vous</a> pour être prévenu de sa diffusion.
              </p>
            ) : audio ? (
              <audio className="audio" controls preload="none" src={audio} />
            ) : embed ? (
              <div className="player" style={{ aspectRatio: 'auto', height: 180, background: 'transparent' }}>
                <iframe src={embed} title={`Écouter : ${e.title}`} loading="lazy" />
              </div>
            ) : null}
            <RichText data={e.notes} />
            {e.transcript && (
              <details className="sources" style={{ marginTop: 32 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Lire la transcription</summary>
                <p style={{ whiteSpace: 'pre-line', marginTop: 12 }}>{e.transcript}</p>
              </details>
            )}
          </div>
          <aside>
            <SideJoin professions={e.professions as never} />
          </aside>
        </div>
      </article>
    </>
  )
}
