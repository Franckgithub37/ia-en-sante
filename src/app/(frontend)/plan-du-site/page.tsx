import type { Metadata } from 'next'
import React from 'react'
import { PageHead } from '../../../components/site/ui'
import { listArticles, listProfessions, listTools } from '../../../lib/payload'
import { pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({ title: 'Plan du site', path: '/plan-du-site' })

export default async function SitemapPage() {
  const [profs, tools, arts] = await Promise.all([listProfessions(), listTools(undefined, 200), listArticles({ limit: 50 })])
  return (
    <>
      <PageHead title="Plan du site" crumbs={[{ label: 'Plan du site' }]} />
      <section className="pbody">
        <div className="plan">
          <div>
            <h2>Rubriques</h2>
            <ul>
              <li><a href="/bancs-essai">Bancs d’essai</a></li>
              <li><a href="/forum">Forum</a></li>
              <li><a href="/videos">Vidéos d’astuces</a></li>
              <li><a href="/actualites">Actualités</a></li>
              <li><a href="/masterclass">Masterclass</a></li>
              <li><a href="/podcast">Podcast</a></li>
              <li><a href="/rejoindre">Rejoindre</a></li>
            </ul>
          </div>
          <div>
            <h2>Par métier</h2>
            <ul>{profs.map((p) => <li key={p.id}><a href={`/metiers/${p.slug}`}>{p.name}</a></li>)}</ul>
          </div>
          <div>
            <h2>Bancs d’essai</h2>
            <ul>{tools.map((t) => <li key={t.id}><a href={`/bancs-essai/${t.slug}`}>{t.name}</a></li>)}</ul>
          </div>
          <div>
            <h2>Actualités récentes</h2>
            <ul>{(arts.docs as { id: number; slug?: string | null; title: string }[]).map((a) => <li key={a.id}><a href={`/actualites/${a.slug}`}>{a.title}</a></li>)}</ul>
          </div>
          <div>
            <h2>Informations</h2>
            <ul>
              <li><a href="/charte">Charte</a></li>
              <li><a href="/regles-du-forum">Règles du forum</a></li>
              <li><a href="/mentions-legales">Mentions légales</a></li>
              <li><a href="/confidentialite">Confidentialité</a></li>
              <li><a href="/cookies">Cookies</a></li>
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
