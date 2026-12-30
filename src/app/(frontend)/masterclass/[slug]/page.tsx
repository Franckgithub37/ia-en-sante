import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { SideJoin } from '../../../../components/site/Related'
import { RichText } from '../../../../components/site/RichText'
import { Arrow, Img, JsonLd, PageHead } from '../../../../components/site/ui'
import { MembersWall } from '../../../../components/site/MembersWall'
import { embedUrl, getMember } from '../../../../lib/member'
import { frDate, getMasterclass, mediaSrc, siteUrl } from '../../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../../lib/seo'

type P = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const m = await getMasterclass((await params).slug)
  if (!m) return {}
  return pageMeta({ title: `Masterclass : ${m.title}`, short: m.title, description: m.summary, path: `/masterclass/${m.slug}`, doc: m, image: m.cover, noindex: !m.startsAt && !m.replayUrl })
}

export default async function MasterclassPage({ params }: { params: P }) {
  const m = await getMasterclass((await params).slug)
  if (!m) notFound()
  const past = Boolean(m.startsAt && Date.parse(m.startsAt) < Date.now())
  const member = past && m.replayMembersOnly ? await getMember() : null
  const replay = past && m.replayUrl && (!m.replayMembersOnly || member) ? embedUrl(m.replayUrl) : null
  const cover = mediaSrc(m.cover, 'wide')
  const speaker = mediaSrc(m.speakerPhoto, 'thumb')
  const end = m.startsAt ? new Date(Date.parse(m.startsAt) + (m.durationMinutes ?? 60) * 60000).toISOString() : undefined
  return (
    <>
      {m.startsAt && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: m.title,
            description: m.summary,
            startDate: m.startsAt,
            endDate: end,
            eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
            eventStatus: 'https://schema.org/EventScheduled',
            location: { '@type': 'VirtualLocation', url: m.registrationUrl ?? `${siteUrl()}/masterclass/${m.slug}` },
            image: cover ? [cover.src.startsWith('http') ? cover.src : `${siteUrl()}${cover.src}`] : undefined,
            organizer: { '@id': `${siteUrl()}/#org` },
            performer: m.speakerName ? { '@type': 'Person', name: m.speakerName } : undefined,
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR', availability: 'https://schema.org/InStock', url: m.registrationUrl ?? `${siteUrl()}/masterclass/${m.slug}` },
            inLanguage: 'fr-FR',
          }}
        />
      )}
      <JsonLd data={breadcrumbLd([{ name: 'Masterclass', path: '/masterclass' }, { name: m.title, path: `/masterclass/${m.slug}` }])} />
      <PageHead kicker={past ? '05 · Masterclass · en replay' : '05 · Masterclass · prochaine séance'} title={m.title} lead={m.summary} crumbs={[{ href: '/masterclass', label: 'Masterclass' }, { label: m.title }]}>
        <p className="pmeta">
          <span>
            <b>{m.startsAt ? frDate(m.startsAt, true) : 'Date annoncée prochainement'}</b>
          </span>
          <span>{m.durationMinutes ?? 60} min, en ligne</span>
          {m.speakerName && <span>Avec {m.speakerName}</span>}
        </p>
      </PageHead>
      <article className="pbody">
        <div className="cols">
          <div>
            {replay ? (
              <div className="player">
                <iframe src={replay} title={`Replay : ${m.title}`} allowFullScreen loading="lazy" />
              </div>
            ) : (
              cover && (
                <figure className="coverimg bw">
                  <Img m={cover} eager />
                </figure>
              )
            )}
            {past && m.replayUrl && !replay && (
              <div style={{ marginBottom: 32 }}>
                <MembersWall
                  title="Voir le replay"
                  text="Les replays des masterclass sont réservés aux membres de la communauté. L’inscription est gratuite."
                  next={`/masterclass/${m.slug}`}
                />
              </div>
            )}
            <RichText data={m.program} />
            {m.speakerName && (
              <section className="panel" style={{ maxWidth: 740, marginTop: 32, display: 'flex', gap: 18, alignItems: 'center' }}>
                {speaker && <Img m={speaker} className="" />}
                <div>
                  <h2 style={{ marginBottom: 4 }}>{m.speakerName}</h2>
                  {m.speakerRole && <p style={{ color: '#44516A' }}>{m.speakerRole}</p>}
                </div>
              </section>
            )}
          </div>
          <aside>
            {!past && (
              <div className="panel">
                <h2>Participer</h2>
                <p style={{ fontSize: 15, color: '#44516A' }}>Gratuit, en ligne. Vos questions sont prises en direct.{m.capacity ? ` Jauge : ${m.capacity} participants.` : ''}</p>
                <a className="btn b1" href={m.registrationUrl || '/rejoindre'} rel={m.registrationUrl ? 'noopener' : undefined}>
                  Réserver ma place
                  <Arrow />
                </a>
              </div>
            )}
            <SideJoin professions={m.professions as never} />
          </aside>
        </div>
      </article>
    </>
  )
}
