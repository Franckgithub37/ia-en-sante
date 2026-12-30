import type { Metadata } from 'next'
import React from 'react'
import { Arrow, JsonLd, PageHead } from '../../../components/site/ui'
import { listProfessions } from '../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({
  short: 'L’IA en santé par métier : guides et outils',
  title: 'L’IA en santé par métier : médecins, infirmiers, pharmaciens, cadres',
  description: 'Un guide par métier de santé : cas d’usage concrets de l’IA, outils testés, vidéos d’astuces et discussions entre pairs.',
  path: '/metiers',
})

export default async function ProfessionsPage() {
  const profs = await listProfessions()
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Par métier', path: '/metiers' }])} />
      <PageHead kicker="Par métier" title="L’IA en santé," em="vue depuis votre exercice." lead="Les cas d’usage, les outils testés, les discussions du forum et les vidéos qui vous concernent." crumbs={[{ label: 'Par métier' }]} />
      <section className="pbody jobs">
        <div className="g" style={{ marginTop: 0 }}>
          {profs.map((p, i) => (
            <a key={p.id} href={`/metiers/${p.slug}`}>
              <span>
                <small>{String(i + 1).padStart(2, '0')}</small>
                {p.name}
              </span>
              <Arrow />
            </a>
          ))}
        </div>
        {profs.length === 0 && <p className="empty">Les guides par métier arrivent.</p>}
      </section>
    </>
  )
}
