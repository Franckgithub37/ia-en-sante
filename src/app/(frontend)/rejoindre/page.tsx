import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'
import { SignupForm } from '../../../components/site/AuthForms'
import { JsonLd, PageHead } from '../../../components/site/ui'
import { getMember } from '../../../lib/member'
import { breadcrumbLd, pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Rejoindre la communauté IA en santé (gratuit)',
  description: 'Inscription gratuite à la communauté IA en santé : vidéos d’astuces, bancs d’essai complets, masterclass et replays, forum entre pairs et lettre News IA.',
  path: '/rejoindre',
})

type SP = Promise<{ email?: string; metier?: string; suite?: string }>

export default async function JoinPage({ searchParams }: { searchParams: SP }) {
  const { email, metier, suite } = await searchParams
  if (await getMember()) redirect(suite && suite.startsWith('/') && !suite.startsWith('//') && !suite.startsWith('/\\') ? suite : '/mon-compte')
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Rejoindre', path: '/rejoindre' }])} />
      <PageHead kicker="Rejoindre" title="Votre place est gratuite." em="Il ne manque que vous." crumbs={[{ label: 'Rejoindre' }]} />
      <section className="pbody tint" data-no-dock="">
        <div className="formpage">
          <div>
            <p className="joinlead">
              L’inscription est gratuite. Elle est nécessaire pour suivre les nouveautés et accéder aux contenus réservés aux membres :
            </p>
            <ol className="why3">
              <li>
                <b>01</b>
                <div>
                  <strong>Les vidéos d’astuces</strong>
                  <span>Les démonstrations pas à pas, les consignes à copier, les transcriptions.</span>
                </div>
              </li>
              <li>
                <b>02</b>
                <div>
                  <strong>Les bancs d’essai complets</strong>
                  <span>La grille détaillée, les points forts, les limites et le verdict des soignants testeurs.</span>
                </div>
              </li>
              <li>
                <b>03</b>
                <div>
                  <strong>Les masterclass et leurs replays</strong>
                  <span>En direct avec un praticien, puis en replay réservé aux membres.</span>
                </div>
              </li>
              <li>
                <b>04</b>
                <div>
                  <strong>Le forum entre pairs</strong>
                  <span>Posez vos questions, partagez ce qui marche. Votre compte vous y connecte directement.</span>
                </div>
              </li>
              <li>
                <b>05</b>
                <div>
                  <strong>La lettre News IA</strong>
                  <span>Les actualités, la nouvelle vidéo et le dernier podcast, choisis selon votre métier.</span>
                </div>
              </li>
            </ol>
            <p className="hint" style={{ marginTop: 28, color: '#44516A', fontSize: 15 }}>
              Réservé aux professionnels et étudiants en santé. Vos données ne sont jamais vendues. <a href="/confidentialite">Confidentialité</a>
            </p>
          </div>
          <SignupForm email={email} metier={metier} next={suite} />
        </div>
      </section>
    </>
  )
}
