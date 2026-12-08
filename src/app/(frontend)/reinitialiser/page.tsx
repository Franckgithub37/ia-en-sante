import type { Metadata } from 'next'
import React from 'react'
import { ResetForm } from '../../../components/site/AuthForms'
import { PageHead } from '../../../components/site/ui'
import { pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({ title: 'Nouveau mot de passe', path: '/reinitialiser', noindex: true })

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams
  return (
    <>
      <PageHead kicker="Membres" title="Nouveau mot de passe" crumbs={[{ label: 'Nouveau mot de passe' }]} />
      <section className="pbody tint" data-no-dock="">
        <div className="formpage">
          <p className="lede">Choisissez un mot de passe d’au moins 10 caractères.</p>
          {token ? <ResetForm token={token} /> : <p className="notice">Lien incomplet. <a href="/mot-de-passe-oublie">Demander un nouveau lien</a></p>}
        </div>
      </section>
    </>
  )
}
