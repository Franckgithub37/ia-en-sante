import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { FormationSide } from '../../../../components/site/Formation'
import { RichText } from '../../../../components/site/RichText'
import { Img, JsonLd, PageHead } from '../../../../components/site/ui'
import { ARTICLE_CATEGORIES, labelOf } from '../../../../lib/constants'
import { frDate, getArticle, mediaSrc, siteUrl } from '../../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../../lib/seo'

type P = Promise<{ slug: string }>

/** Nombre de mots d’un contenu Lexical, pour la durée de lecture. */
function countWords(node: unknown): number {
  if (!node || typeof node !== 'object') return 0
  const n = node as { text?: string; children?: unknown[]; root?: unknown }
  if (n.root) return countWords(n.root)
  const own = typeof n.text === 'string' ? n.text.split(/\s+/).filter(Boolean).length : 0
  return own + (n.children ?? []).reduce<number>((t, c) => t + countWords(c), 0)
}

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const a = await getArticle((await params).slug)
  if (!a) return {}
  return pageMeta({ title: a.title, description: a.excerpt, path: `/actualites/${a.slug}`, doc: a, image: a.cover, type: 'article', publishedTime: a.publishedAt })
}

export default async function ArticlePage({ params }: { params: P }) {
  const a = await getArticle((await params).slug)
  if (!a) notFound()
  const cover = mediaSrc(a.cover, 'wide')
  const author = typeof a.author === 'object' && a.author ? a.author : null
  const url = `${siteUrl()}/actualites/${a.slug}`
  const minutes = Math.max(1, Math.round(countWords(a.content) / 220))
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: a.title,
          description: a.excerpt,
          datePublished: a.publishedAt,
          dateModified: a.updatedAt,
          mainEntityOfPage: url,
          image: cover ? [cover.src.startsWith('http') ? cover.src : `${siteUrl()}${cover.src}`] : undefined,
          author: author ? { '@type': 'Person', name: author.name } : { '@type': 'Organization', name: 'IA en santé' },
          publisher: { '@id': `${siteUrl()}/#org` },
          citation: a.sources?.map((s) => s.url || s.label),
          inLanguage: 'fr-FR',
        }}
      />
      <JsonLd data={breadcrumbLd([{ name: 'Actualités', path: '/actualites' }, { name: a.title, path: `/actualites/${a.slug}` }])} />
      <PageHead className="arthead" kicker={`04 · Actualités · ${labelOf(ARTICLE_CATEGORIES, a.category)}`} title={a.title} crumbs={[{ href: '/actualites', label: 'Actualités' }, { label: a.title }]}>
        <p className="pmeta">
          <span>
            Publié le <b>{frDate(a.publishedAt)}</b>
          </span>
          {author && <span>Par {author.name}</span>}
          <span>{minutes} min de lecture</span>
        </p>
      </PageHead>
      <article className="art">
        <div className="artwrap">
          {cover && (
            <figure className="artcover">
              <Img m={cover} eager sizes="(max-width: 1360px) 100vw, 1320px" />
            </figure>
          )}
          <div className="artcols">
            <div className="artmain">
              <p className="lede">{a.excerpt}</p>
              <RichText data={a.content} />
              {a.whatChanges && (
                <aside className="whatbox" aria-label="Ce que ça change pour vous">
                  <h2>Ce que ça change pour vous</h2>
                  <RichText data={a.whatChanges} />
                </aside>
              )}
              {Array.isArray(a.gallery) && a.gallery.length > 0 && (
                <div className="gallery">
                  {a.gallery.map((g, i) => {
                    const m = mediaSrc(g, 'wide')
                    return m ? (
                      <figure key={i}>
                        <Img m={m} sizes="(max-width: 700px) 100vw, 40vw" />
                        {m.alt && <figcaption>{m.alt}</figcaption>}
                      </figure>
                    ) : null
                  })}
                </div>
              )}
              <section className="sources" aria-label="Sources">
                <h2>Sources</h2>
                <ul>
                  {a.sources?.map((s, i) => (
                    <li key={i}>
                      {s.url ? (
                        <a href={s.url} rel="noopener nofollow" target="_blank">
                          {s.label}
                        </a>
                      ) : (
                        s.label
                      )}
                      {s.date ? `, ${frDate(s.date)}` : ''}
                    </li>
                  ))}
                </ul>
              </section>
              <p className="artforum">
                Une question, un retour d’expérience ? <a href="/forum">On en parle au forum</a>.
              </p>
            </div>
            <aside className="artside">
              <FormationSide professions={a.professions as never} />
            </aside>
          </div>
        </div>
      </article>
    </>
  )
}
