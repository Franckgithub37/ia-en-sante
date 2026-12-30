import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { RichText } from '../../../../components/site/RichText'
import { Arrow, JsonLd, PageHead } from '../../../../components/site/ui'
import { TOOL_CATEGORIES, labelOf } from '../../../../lib/constants'
import { frDate, getProfession, listArticles, listEpisodes, listMasterclasses, listTools, listVideos } from '../../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../../lib/seo'

type P = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const p = await getProfession((await params).slug)
  if (!p) return {}
  return pageMeta({ title: p.headline, short: p.headline.length > 65 ? p.headline.split(' : ')[0] + ' : usages et outils' : undefined, description: p.intro, path: `/metiers/${p.slug}`, doc: p })
}

export default async function ProfessionPage({ params }: { params: P }) {
  const p = await getProfession((await params).slug)
  if (!p) notFound()
  const rel = { professions: { contains: p.id } }
  const [articles, tools, videos, masterclasses, episodes] = await Promise.all([
    listArticles({ limit: 4, where: rel }),
    listTools(rel, 6),
    listVideos(rel, 6),
    listMasterclasses(rel, 4),
    listEpisodes(rel, 4),
  ])
  const arts = articles.docs as import('../../../../payload-types').Article[]
  return (
    <>
      {p.faq && p.faq.length > 0 && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
          }}
        />
      )}
      <JsonLd data={breadcrumbLd([{ name: 'Par métier', path: '/metiers' }, { name: p.name, path: `/metiers/${p.slug}` }])} />
      <PageHead kicker={`Par métier · ${p.name}`} title={p.headline} lead={p.intro} crumbs={[{ href: '/metiers', label: 'Par métier' }, { label: p.name }]} />
      <article className="pbody">
        {p.useCases && p.useCases.length > 0 && (
          <section style={{ marginBottom: 56 }}>
            <h2 className="h m" style={{ marginBottom: 24 }}>
              Cas d’usage concrets
            </h2>
            <ol className="why3" style={{ maxWidth: 900 }}>
              {p.useCases.map((u, i) => (
                <li key={i}>
                  <b>{String(i + 1).padStart(2, '0')}</b>
                  <div>
                    <strong>{u.title}</strong>
                    {u.text && <span>{u.text}</span>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
        <RichText data={p.body} />

        {tools.length > 0 && (
          <section style={{ marginTop: 56 }}>
            <h2 className="h m" style={{ marginBottom: 24 }}>
              Outils testés pour vous
            </h2>
            <div className="grid">
              {tools.map((t) => (
                <a className="tile noimg" key={t.id} href={`/bancs-essai/${t.slug}`}>
                  {typeof t.overall === 'number' && (
                    <span className="score">
                      {String(t.overall).replace('.', ',')}
                      <small>/5</small>
                    </span>
                  )}
                  <span className="meta">{labelOf(TOOL_CATEGORIES, t.category)}</span>
                  <h3>{t.name}</h3>
                  <p>{t.summary}</p>
                </a>
              ))}
            </div>
          </section>
        )}

        {arts.length > 0 && (
          <section style={{ marginTop: 56 }}>
            <h2 className="h m" style={{ marginBottom: 24 }}>
              Dernières actualités
            </h2>
            <div className="grid">
              {arts.map((a) => (
                <a className="tile noimg" key={a.id} href={`/actualites/${a.slug}`}>
                  <span className="meta">{frDate(a.publishedAt)}</span>
                  <h3>{a.title}</h3>
                  <p>{a.excerpt}</p>
                </a>
              ))}
            </div>
          </section>
        )}

        {(videos.length > 0 || masterclasses.length > 0 || episodes.length > 0) && (
          <section style={{ marginTop: 56 }}>
            <h2 className="h m" style={{ marginBottom: 24 }}>
              À voir et à écouter
            </h2>
            <div className="grid">
              {videos.map((v) => (
                <a className="tile noimg" key={`v${v.id}`} href={`/videos/${v.slug}`}>
                  <span className="meta">Vidéo d’astuce</span>
                  <h3>{v.title}</h3>
                </a>
              ))}
              {masterclasses.map((m) => (
                <a className="tile noimg" key={`m${m.id}`} href={`/masterclass/${m.slug}`}>
                  <span className="meta">Masterclass · {m.startsAt ? frDate(m.startsAt) : 'date à venir'}</span>
                  <h3>{m.title}</h3>
                </a>
              ))}
              {episodes.map((e) => (
                <a className="tile noimg" key={`e${e.id}`} href={`/podcast/${e.slug}`}>
                  <span className="meta">Podcast · épisode {e.number}</span>
                  <h3>{e.title}</h3>
                </a>
              ))}
            </div>
          </section>
        )}

        {p.faq && p.faq.length > 0 && (
          <section className="faq" style={{ marginTop: 56, maxWidth: 900 }}>
            <h2 className="h m" style={{ marginBottom: 24 }}>
              Questions fréquentes
            </h2>
            {p.faq.map((f, i) => (
              <details key={i} open={i === 0}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </section>
        )}

        <p className="go2" style={{ marginTop: 48, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <a className="btn b3" href={p.forumCategoryUrl || '/forum'}>
            En parler avec des {p.name.toLowerCase()}
            <Arrow />
          </a>
          <a className="btn b1" href="/rejoindre">
            Rejoindre gratuitement
            <Arrow />
          </a>
        </p>
      </article>
    </>
  )
}
