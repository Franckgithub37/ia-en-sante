import type { Metadata } from 'next'
import React from 'react'
import { VerifyAccount } from '../../../components/site/AuthForms'
import { PageHead } from '../../../components/site/ui'
import { pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({ title: 'Confirmer mon adresse', path: '/confirmer', noindex: true })

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams
  return (
    <>
      <PageHead kicker="Membres" title="Confirmation de votre adresse" crumbs={[{ label: 'Confirmation' }]} />
      <section className="pbody tint" data-no-dock="">
        {token ? <VerifyAccount token={token} /> : <p className="notice">Lien incomplet.</p>}
      </section>
    </>
  )
}
