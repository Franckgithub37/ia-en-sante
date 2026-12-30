import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'
import { Arrow, JsonLd, PageHead } from '../../../components/site/ui'
import { MembersWall } from '../../../components/site/MembersWall'
import { getMember } from '../../../lib/member'
import { forumUrl } from '../../../lib/payload'
import { breadcrumbLd, pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({
  short: 'Forum IA en santé entre soignants',
  title: 'Forum IA en santé : les soignants se répondent entre pairs',
  description: 'Le forum de la communauté IA en santé : des espaces par métier et par sujet pour échanger sur les outils, les consignes et les usages de l’IA en santé. Aucune donnée de patient.',
  path: '/forum',
})

export default async function ForumPage() {
  const url = forumUrl()
  const member = await getMember()
  // Le forum est réservé aux membres : connexion directe par le compte du site
  if (url && member) redirect(url)
  if (url)
    return (
      <>
        <PageHead kicker="02 · Forum" title="La réponse vient d’un confrère," em="pas d’une plaquette." lead="Des espaces par métier et par sujet. Une seule règle non négociable : aucune donnée de patient." crumbs={[{ label: 'Forum' }]} />
        <section className="pbody tint">
          <MembersWall
            title="Entrer dans le forum"
            text="Le forum est réservé aux professionnels et étudiants en santé inscrits. Votre compte vous y connecte directement, sans second mot de passe."
            items={['Des espaces par métier et par sujet', 'Des réponses de confrères qui utilisent les outils', 'Une seule règle : aucune donnée de patient']}
            next="/forum"
          />
        </section>
      </>
    )
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Forum', path: '/forum' }])} />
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
