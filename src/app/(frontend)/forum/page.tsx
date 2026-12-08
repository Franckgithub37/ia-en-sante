import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'
import { Arrow, PageHead } from '../../../components/site/ui'
import { forumUrl } from '../../../lib/payload'
import { pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Forum IA en santé : les soignants se répondent entre pairs',
  description: 'Le forum de la communauté IA en santé : des espaces par métier et par sujet pour échanger sur les outils, les consignes et les usages de l’IA en santé. Aucune donnée de patient.',
  path: '/forum',
})

export default function ForumPage() {
  const url = forumUrl()
  if (url) redirect(url)
  return (
    <>
      <PageHead kicker="02 · Forum" title="La réponse vient d’un confrère," em="pas d’une plaquette." lead="Des espaces par métier et par sujet. Une seule règle non négociable : aucune donnée de patient." crumbs={[{ label: 'Forum' }]} />
      <section className="pbody tint">
        <p className="empty">Le forum ouvre très bientôt. Créez votre compte dès maintenant : il vous connectera directement au forum.</p>
        <p className="go2">
          <a className="btn b1" href="/rejoindre">
            Rejoindre gratuitement
            <Arrow />
          </a>
        </p>
      </section>
    </>
  )
}
