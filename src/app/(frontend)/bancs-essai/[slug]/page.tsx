import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { MembersWall } from '../../../../components/site/MembersWall'
import { SideJoin } from '../../../../components/site/Related'
import { RichText } from '../../../../components/site/RichText'
import { Img, JsonLd, PageHead } from '../../../../components/site/ui'
import { SCORE_CRITERIA, TOOL_CATEGORIES, labelOf } from '../../../../lib/constants'
import { getMember } from '../../../../lib/member'
import { frDate, getTool, mediaSrc, siteUrl } from '../../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../../lib/seo'

type P = Promise<{ slug: string }>

const HOSTING: Record<string, string> = { hds: 'HDS certifié', ue: 'Union européenne', 'hors-ue': 'Hors Union européenne', inconnu: 'Non précisé par l’éditeur' }

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const t = await getTool((await params).slug)
  if (!t) return {}
  return pageMeta({
    title: `${t.name} : banc d’essai par des soignants`,
    description: t.summary,
    path: `/bancs-essai/${t.slug}`,
    doc: t,
    image: t.screenshots?.[0] ?? t.logo,
    noindex: Boolean(t.isExample),
  })
}

export default async function ToolPage({ params }: { params: P }) {
  const t = await getTool((await params).slug)
  if (!t) notFound()
  const logo = mediaSrc(t.logo, 'thumb')
  const scores = (t.scores ?? {}) as Record<string, number>
  // Le test complet (grille détaillée, points forts, limites, verdict, captures) est réservé aux membres
  const member = await getMember()
  return (
    <>
      {!t.isExample && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: t.name,
            applicationCategory: 'HealthApplication',
            operatingSystem: 'Web',
            url: t.website ?? undefined,
            publisher: t.vendor ? { '@type': 'Organization', name: t.vendor } : undefined,
            review: {
              '@type': 'Review',
              author: { '@type': 'Organization', name: 'IA en santé' },
              datePublished: t.testedAt,
              reviewRating: { '@type': 'Rating', ratingValue: t.overall, bestRating: 5, worstRating: 0 },
              url: `${siteUrl()}/bancs-essai/${t.slug}`,
            },
          }}
        />
      )}
      <JsonLd data={breadcrumbLd([{ name: 'Bancs d’essai', path: '/bancs-essai' }, { name: t.name, path: `/bancs-essai/${t.slug}` }])} />
      <PageHead kicker={`01 · Bancs d’essai · ${labelOf(TOOL_CATEGORIES, t.category)}`} title={t.name} lead={t.summary} crumbs={[{ href: '/bancs-essai', label: 'Bancs d’essai' }, { label: t.name }]}>
        <div className="toolhead">
          {logo && <Img m={logo} eager />}
          {typeof t.overall === 'number' && (
            <p className="scorebig" aria-label={`Note globale ${t.overall} sur 5`}>
              {String(t.overall).replace('.', ',')}
              <small>/5</small>
            </p>
          )}
          <p className="pmeta" style={{ marginTop: 0 }}>
            <span>
              Testé le <b>{frDate(t.testedAt)}</b>
            </span>
            {t.testedBy && <span>Par {t.testedBy}</span>}
            {t.isExample && <span className="demo">Exemple, outil fictif</span>}
          </p>
        </div>
      </PageHead>
      <article className="pbody">
        <div className="cols">
          <div>
            {t.tasks && t.tasks.length > 0 && (
              <section style={{ marginTop: 0, marginBottom: 36 }}>
                <h2 className="h m" style={{ fontSize: 'clamp(30px,3vw,42px)' }}>
                  Ce que nous avons testé
                </h2>
                <ul className="tests" style={{ maxWidth: 740 }}>
                  {t.tasks.map((x, i) => (
                    <li key={i}>{x.task}</li>
                  ))}
                </ul>
              </section>
            )}
            {member ? (
              <>
            <div className="card static" style={{ maxWidth: 740, marginTop: 0 }}>
              <header>
                <strong>La grille</strong>
                {t.isExample && <span className="demo">Exemple, outil fictif</span>}
              </header>
              {SCORE_CRITERIA.map((c) => (
                <div className="sc" key={c.key}>
                  <span>{c.label}</span>
                  <i style={{ ['--v' as string]: (Number(scores[c.key]) || 0) / 5 }} />
                  <b>{String(scores[c.key] ?? '-').replace('.', ',')}/5</b>
                </div>
              ))}
            </div>
            {(t.strengths?.length || t.limits?.length) ? (
              <div className="procon">
                {t.strengths?.length ? (
                  <div className="pro">
                    <h2>Points forts</h2>
                    <ul>{t.strengths.map((s, i) => <li key={i}>{s.text}</li>)}</ul>
                  </div>
                ) : null}
                {t.limits?.length ? (
                  <div className="con">
                    <h2>Limites</h2>
                    <ul>{t.limits.map((s, i) => <li key={i}>{s.text}</li>)}</ul>
                  </div>
                ) : null}
              </div>
            ) : null}
            <RichText data={t.verdict} />
            {Array.isArray(t.screenshots) && t.screenshots.length > 0 && (
              <div className="gallery">
                {t.screenshots.map((g, i) => {
                  const m = mediaSrc(g, 'wide')
                  return m ? (
                    <figure key={i}>
                      <Img m={m} />
                      {m.alt && <figcaption>{m.alt}</figcaption>}
                    </figure>
                  ) : null
                })}
              </div>
            )}
              </>
            ) : (
              <MembersWall
                title="Lire le test complet"
                text="La grille détaillée, les points forts, les limites et notre verdict sont réservés aux membres de la communauté. L’inscription est gratuite."
                items={['La note sur chacun des 5 critères', 'Points forts et limites constatés en conditions réelles', 'Le verdict des soignants testeurs, et les captures']}
                next={`/bancs-essai/${t.slug}`}
              />
            )}
            <section className="sources" aria-label="Transparence">
              <h2>Liens d’intérêt</h2>
              <p>{t.conflicts}</p>
            </section>
          </div>
          <aside>
            <div className="panel">
              <h2>En bref</h2>
              <ul>
                {t.vendor && <li>Éditeur : {t.vendor}</li>}
                {t.pricing && <li>Prix constaté : {t.pricing}</li>}
                {t.hosting && <li>Données : {HOSTING[t.hosting]}</li>}
                {t.website && (
                  <li>
                    <a href={t.website} rel="noopener nofollow" target="_blank">
                      Site de l’éditeur
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <SideJoin professions={t.professions as never} />
          </aside>
        </div>
      </article>
    </>
  )
}
