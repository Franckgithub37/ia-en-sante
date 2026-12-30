import type { Metadata } from 'next'
import React from 'react'
import { Img, JsonLd, PageHead } from '../../../components/site/ui'
import { frDate, listMasterclasses, mediaSrc } from '../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({
  short: 'Masterclass IA en santé gratuites et replays',
  title: 'Masterclass IA en santé gratuites, en direct et en replay',
  description: 'Une heure avec un soignant qui utilise l’IA au quotidien : en direct pour poser vos questions, puis en replay pour les membres de la communauté.',
  path: '/masterclass',
})

export default async function MasterclassesPage() {
  const all = await listMasterclasses()
  const now = Date.now()
  const upcoming = all.filter((m) => !m.startsAt || Date.parse(m.startsAt) >= now)
  const past = all.filter((m) => m.startsAt && Date.parse(m.startsAt) < now).reverse()
  const Tile = ({ m }: { m: (typeof all)[number] }) => (
    <a className="tile" href={`/masterclass/${m.slug}`}>
      <figure className="ph" style={{ margin: 0 }}>
        <Img m={mediaSrc(m.cover, 'card') ?? { src: '/img/masterclass.jpg', alt: '' }} sizes="(max-width: 700px) 100vw, 33vw" />
      </figure>
      <span className="meta">{m.startsAt ? frDate(m.startsAt, true) : 'Date à venir'}</span>
      <h3>{m.title}</h3>
      <p>
        {m.summary}
        {m.speakerName ? ` Avec ${m.speakerName}.` : ''}
      </p>
    </a>
  )
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Masterclass', path: '/masterclass' }])} />
      <PageHead kicker="05 · Masterclass" title="Une heure avec un praticien" em="qui s’y est mis." lead="En direct pour poser vos questions, puis en replay pour les membres." crumbs={[{ label: 'Masterclass' }]} />
      <section className="pbody">
        <h2 className="h m" style={{ marginBottom: 28 }}>
          Prochaines séances
        </h2>
        {upcoming.length ? <div className="grid">{upcoming.map((m) => <Tile key={m.id} m={m} />)}</div> : <p className="empty">Les prochaines dates sont en cours de programmation.</p>}
        {past.length > 0 && (
          <>
            <h2 className="h m" style={{ margin: '64px 0 28px' }}>
              En replay
            </h2>
            <div className="grid">{past.map((m) => <Tile key={m.id} m={m} />)}</div>
          </>
        )}
      </section>
    </>
  )
}
