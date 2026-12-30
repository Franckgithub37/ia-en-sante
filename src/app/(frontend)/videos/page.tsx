import type { Metadata } from 'next'
import React from 'react'
import { Img, JsonLd, PageHead } from '../../../components/site/ui'
import { listVideos, mediaSrc } from '../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({
  short: 'Vidéos d’astuces IA pour les soignants',
  title: 'Vidéos d’astuces IA pour les soignants, en 2 à 3 minutes',
  description: 'Une astuce d’IA en santé par vidéo, en deux à trois minutes, filmée par des soignants et applicable dans la journée : dictée, courriers, synthèses, données identifiantes.',
  path: '/videos',
})

export default async function VideosPage() {
  const videos = await listVideos()
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Vidéos d’astuces', path: '/videos' }])} />
      <PageHead kicker="03 · Vidéos d’astuces" title="Une astuce," em="deux à trois minutes." lead="Filmées par des soignants, pensées pour être refaites dans la journée." crumbs={[{ label: 'Vidéos d’astuces' }]} />
      <section className="pbody t-black" style={{ background: 'var(--black)' }}>
        {videos.length === 0 ? (
          <p className="empty" style={{ color: '#C9C6BF', borderColor: 'rgba(244,241,234,.3)' }}>Les premières vidéos arrivent.</p>
        ) : (
          <div className="grid">
            {videos.map((v, i) => (
              <a className="tile" key={v.id} href={`/videos/${v.slug}`}>
                <figure className="ph" style={{ margin: 0 }}>
                  <Img m={mediaSrc(v.poster, 'card') ?? { src: `/img/v${(i % 6) + 1}.jpg`, alt: '' }} sizes="(max-width: 700px) 100vw, 33vw" />
                  <span className="num" aria-hidden="true" style={{ position: 'absolute', left: 14, top: 8, font: '900 54px/1 var(--disp)', color: 'var(--bone)', mixBlendMode: 'difference' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {v.comingSoon && <span className="soon">Bientôt</span>}
                </figure>
                <span className="meta">
                  {v.audience ?? 'Tous métiers'} · {v.durationMinutes ? `${v.durationMinutes} min` : '2 à 3 min'}
                  {v.membersOnly ? ' · membres' : ''}
                </span>
                <h2>{v.title}</h2>
                <p>{v.description}</p>
              </a>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
