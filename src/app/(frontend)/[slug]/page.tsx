import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { RichText } from '../../../components/site/RichText'
import { JsonLd, PageHead } from '../../../components/site/ui'
import { frDate, getPage } from '../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../lib/seo'

type P = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const p = await getPage((await params).slug)
  if (!p) return {}
  return pageMeta({ title: p.title, description: p.intro || `${p.title} du site IA en santé, la communauté francophone des soignants autour de l’intelligence artificielle, animée par Elliacare.`, path: `/${p.slug}`, doc: p })
}

export default async function SimplePage({ params }: { params: P }) {
  const p = await getPage((await params).slug)
  if (!p) notFound()
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: p.title, path: `/${p.slug}` }])} />
      <PageHead title={p.title} lead={p.intro ?? undefined} crumbs={[{ label: p.title }]} />
      <article className="pbody">
        <RichText data={p.content} />
        <p className="sources">Mis à jour le {frDate(p.updatedAt)}</p>
      </article>
    </>
  )
}
