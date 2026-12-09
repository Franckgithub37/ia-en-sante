import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'
import { SignupForm } from '../../../components/site/AuthForms'
import { PageHead } from '../../../components/site/ui'
import { getMember } from '../../../lib/member'
import { pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({
  title: 'Rejoindre la communauté IA en santé (gratuit)',
  description: 'Rejoignez gratuitement la communauté francophone des soignants autour de l’IA : forum entre pairs, bancs d’essai, astuces vidéo, masterclass et lettre hebdomadaire.',
  path: '/rejoindre',
})

type SP = Promise<{ email?: string; metier?: string; suite?: string }>

export default async function JoinPage({ searchParams }: { searchParams: SP }) {
  const { email, metier, suite } = await searchParams
  if (await getMember()) redirect(suite && suite.startsWith('/') && !suite.startsWith('//') && !suite.startsWith('/\\') ? suite : '/mon-compte')
  return (
    <>
      <PageHead kicker="Rejoindre" title="Votre place est gratuite." em="Il ne manque que vous." crumbs={[{ label: 'Rejoindre' }]} />
      <section className="pbody tint" data-no-dock="">
        <div className="formpage">
          <div>
            <ol className="why3">
              <li>
                <b>01</b>
                <div>
                  <strong>Le forum entre pairs</strong>
                  <span>Posez vos questions, partagez ce qui marche. Votre compte vous connecte aussi au forum.</span>
                </div>
              </li>
              <li>
                <b>02</b>
                <div>
                  <strong>La lettre de la semaine</strong>
                  <span>Le banc d’essai, l’astuce et l’actualité qui concernent votre métier.</span>
                </div>
              </li>
              <li>
                <b>03</b>
                <div>
                  <strong>Les replays des masterclass</strong>
                  <span>En direct avec un praticien, puis en replay réservé aux membres.</span>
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
