import type { Metadata } from 'next'
import React from 'react'
import { ForgotForm } from '../../../components/site/AuthForms'
import { PageHead } from '../../../components/site/ui'
import { pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({ title: 'Mot de passe oublié', path: '/mot-de-passe-oublie', noindex: true })

export default function ForgotPage() {
  return (
    <>
      <PageHead kicker="Membres" title="Mot de passe oublié" crumbs={[{ label: 'Mot de passe oublié' }]} />
      <section className="pbody tint" data-no-dock="">
        <div className="formpage">
          <p className="lede">Indiquez l’adresse de votre compte : vous recevez un lien pour choisir un nouveau mot de passe.</p>
          <ForgotForm />
        </div>
      </section>
    </>
  )
}
