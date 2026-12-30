import type { Metadata } from 'next'
import React from 'react'
import { Img, JsonLd, PageHead } from '../../../components/site/ui'
import { TOOL_CATEGORIES, labelOf } from '../../../lib/constants'
import { frDate, listTools, mediaSrc } from '../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({
  short: 'Bancs d’essai des outils d’IA en santé',
  title: 'Bancs d’essai des outils d’IA en santé : scribes, dictée, assistants',
  description:
    'Quel outil d’IA pour quelle tâche de soin ? Scribes médicaux, dictée, assistants, recherche bibliographique : chaque outil passe la même grille, testé par des soignants, sans lien avec les éditeurs.',
  path: '/bancs-essai',
})

export default async function ToolsPage() {
  const tools = await listTools()
  const used = TOOL_CATEGORIES.filter((c) => tools.some((t) => t.category === c.value))
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Bancs d’essai', path: '/bancs-essai' }])} />
      <PageHead
        kicker="01 · Bancs d’essai"
        title="Quel outil,"
        em="pour quelle tâche ?"
        lead="Chaque outil passe la même grille, sur de vraies tâches de soignants. Nous ne sommes liés à aucun éditeur, et nous disons aussi ce qui ne marche pas."
        crumbs={[{ label: 'Bancs d’essai' }]}
      />
      <section className="pbody tint">
        {used.length > 1 && (
          <div className="filters" role="group" aria-label="Filtrer par catégorie" data-filter="toolgrid">
            <button type="button" aria-pressed="true" data-v="">
              Toutes
            </button>
            {used.map((c) => (
              <button key={c.value} type="button" aria-pressed="false" data-v={c.value}>
                {c.label}
              </button>
            ))}
          </div>
        )}
        {tools.length === 0 ? (
          <p className="empty">Les premiers bancs d’essai sont en cours. Inscrivez-vous pour les recevoir dès leur publication.</p>
        ) : (
          <div className="grid" id="toolgrid">
            {tools.map((t) => {
              const img = mediaSrc(t.screenshots?.[0] ?? t.logo, 'card')
              return (
                <a className={`tile${img ? '' : ' noimg'}`} key={t.id} href={`/bancs-essai/${t.slug}`} data-cat={t.category}>
                  {img && (
                    <figure className="ph" style={{ margin: 0 }}>
                      <Img m={img} sizes="(max-width: 700px) 100vw, 33vw" />
                    </figure>
                  )}
                  {typeof t.overall === 'number' && (
                    <span className="score" aria-label={`Note globale ${t.overall} sur 5`}>
                      {String(t.overall).replace('.', ',')}
                      <small>/5</small>
                    </span>
                  )}
                  <span className="meta">
                    {labelOf(TOOL_CATEGORIES, t.category)} · testé le {frDate(t.testedAt)}
                    {t.isExample ? ' · exemple, outil fictif' : ''}
                  </span>
                  <h2>{t.name}</h2>
                  <p>{t.summary}</p>
                </a>
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}
