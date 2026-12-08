import type { Metadata } from 'next'
import React from 'react'
import { Img, JsonLd, PageHead } from '../../../components/site/ui'
import { ARTICLE_CATEGORIES, labelOf } from '../../../lib/constants'
import { frDate, listArticles, mediaSrc } from '../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../lib/seo'

type SP = Promise<{ categorie?: string; page?: string }>

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const { categorie, page } = await searchParams
  const cat = labelOf(ARTICLE_CATEGORIES, categorie)
  return pageMeta({
    title: categorie ? `Actualités de l’IA en santé : ${cat}` : 'Actualités de l’IA en santé, datées et sourcées',
    description: 'Textes, études, outils : ce qui change dans l’IA en santé et ce que ça change pour les soignants. Chaque information est datée et renvoie à sa source.',
    path: `/actualites${categorie ? `?categorie=${categorie}` : ''}${page && page !== '1' ? `${categorie ? '&' : '?'}page=${page}` : ''}`,
  })
}

export default async function ArticlesPage({ searchParams }: { searchParams: SP }) {
  const { categorie, page } = await searchParams
  const current = Math.max(1, Number(page) || 1)
  const res = await listArticles({ limit: 12, page: current, where: categorie ? { category: { equals: categorie } } : undefined })
  const docs = res.docs as import('../../../payload-types').Article[]
  const q = (p: number, c?: string) => {
    const params = new URLSearchParams()
    if (c) params.set('categorie', c)
    if (p > 1) params.set('page', String(p))
    const s = params.toString()
    return `/actualites${s ? `?${s}` : ''}`
  }
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Actualités', path: '/actualites' }])} />
      <PageHead kicker="04 · Actualités" title="Ce qui change," em="et ce que ça change pour vous." lead="Chaque information est datée et renvoie à sa source." crumbs={[{ label: 'Actualités' }]} />
      <section className="pbody">
        <nav className="filters" aria-label="Filtrer par catégorie">
          <a href={q(1)} aria-current={!categorie ? 'page' : undefined}>
            Toutes
          </a>
          {ARTICLE_CATEGORIES.map((c) => (
            <a key={c.value} href={q(1, c.value)} aria-current={categorie === c.value ? 'page' : undefined}>
              {c.label}
            </a>
          ))}
        </nav>
        {docs.length === 0 ? (
          <p className="empty">Aucune actualité dans cette catégorie pour le moment.</p>
        ) : (
          <div className="grid">
            {docs.map((a) => {
              const img = mediaSrc(a.cover, 'card')
              return (
                <a className={`tile${img ? '' : ' noimg'}`} key={a.id} href={`/actualites/${a.slug}`}>
                  {img && (
                    <figure className="ph" style={{ margin: 0 }}>
                      <Img m={img} sizes="(max-width: 700px) 100vw, 33vw" />
                    </figure>
                  )}
                  <span className="meta">
                    <time dateTime={a.publishedAt}>{frDate(a.publishedAt)}</time> · {labelOf(ARTICLE_CATEGORIES, a.category)}
                  </span>
                  <h2>{a.title}</h2>
                  <p>{a.excerpt}</p>
                </a>
              )
            })}
          </div>
        )}
        {res.totalPages > 1 && (
          <nav className="pager" aria-label="Pages">
            {Array.from({ length: res.totalPages }, (_, i) => i + 1).map((p) =>
              p === current ? (
                <span key={p} aria-current="page">
                  {p}
                </span>
              ) : (
                <a key={p} href={q(p, categorie)}>
                  {p}
                </a>
              ),
            )}
          </nav>
        )}
      </section>
    </>
  )
}
