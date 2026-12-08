import type { Metadata } from 'next'
import React from 'react'
import { Wave } from '../../../components/site/Marquee'
import { JsonLd, PageHead } from '../../../components/site/ui'
import { frDate, listEpisodes, siteUrl } from '../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Podcast IA en santé : l’IA au quotidien racontée par des soignants',
  description: 'Un épisode, un soignant, un usage concret de l’IA : ce qui marche, ce qui coince, ce qu’il referait autrement. À écouter entre deux visites.',
  path: '/podcast',
})

export default async function PodcastPage() {
  const eps = await listEpisodes()
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'PodcastSeries', name: 'IA en santé, le podcast', url: `${siteUrl()}/podcast`, inLanguage: 'fr-FR', webFeed: process.env.PODCAST_RSS_URL || undefined }} />
      <JsonLd data={breadcrumbLd([{ name: 'Podcast', path: '/podcast' }])} />
      <PageHead kicker="06 · Podcast" title="L’IA au quotidien," em="racontée par ceux qui soignent." lead="Un épisode, un soignant, un usage concret : ce qui marche, ce qui coince, ce qu’il referait autrement." crumbs={[{ label: 'Podcast' }]} />
      <section className="pbody pod tint">
        <div className="two" style={{ alignItems: 'start' }}>
          <figure className="ph" style={{ aspectRatio: '4/3', margin: 0 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/podcast.jpg" alt="Une médecin en blouse parle dans un micro de studio, casque sur les oreilles" style={{ top: 0, height: '100%' }} />
            <Wave />
          </figure>
          <ol className="eps" style={{ marginTop: 0 }}>
            {eps.length === 0 && <li>Le premier épisode est en préparation.</li>}
            {eps.map((e) => (
              <li key={e.id}>
                <span className="n">{String(e.number).padStart(2, '0')}</span>
                <h2 style={{ font: '800 clamp(22px,2vw,28px)/1.05 var(--disp)', textTransform: 'uppercase' }}>
                  <a href={`/podcast/${e.slug}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                    {e.title}
                  </a>
                </h2>
                <span className="st">{e.comingSoon ? 'À venir' : frDate(e.publishedAt)}</span>
                <p>
                  {e.audience}
                  {e.guestName ? ` · avec ${e.guestName}${e.guestRole ? `, ${e.guestRole}` : ''}` : ''}
                  {e.durationMinutes ? ` · ${e.durationMinutes} min` : ''}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
