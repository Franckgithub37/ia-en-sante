import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'
import { LoginForm } from '../../../components/site/AuthForms'
import { PageHead } from '../../../components/site/ui'
import { getMember } from '../../../lib/member'
import { pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({ title: 'Se connecter', path: '/connexion', noindex: true })

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ suite?: string }> }) {
  const { suite } = await searchParams
  if (await getMember()) redirect(suite && suite.startsWith('/') && !suite.startsWith('//') && !suite.startsWith('/\\') ? suite : '/mon-compte')
  return (
    <>
      <PageHead kicker="Membres" title="Se connecter" crumbs={[{ label: 'Se connecter' }]} />
      <section className="pbody tint" data-no-dock="">
        <div className="formpage">
          <div>
            <p className="lede">Un seul compte pour le site et le forum.</p>
          </div>
          <LoginForm next={suite} />
        </div>
      </section>
    </>
  )
}
