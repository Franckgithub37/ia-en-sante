import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import React from 'react'
import { AccountActions, AccountForm } from '../../../components/site/AuthForms'
import { Arrow, PageHead } from '../../../components/site/ui'
import { getMember } from '../../../lib/member'
import { forumUrl } from '../../../lib/payload'
import { pageMeta } from '../../../lib/seo'

export const metadata: Metadata = pageMeta({ title: 'Mon compte', path: '/mon-compte', noindex: true })

export default async function AccountPage() {
  const me = await getMember()
  if (!me) redirect('/connexion?suite=/mon-compte')
  return (
    <>
      <PageHead kicker="Mon compte" title={`Bonjour ${me.firstName},`} em="bienvenue chez vous." crumbs={[{ label: 'Mon compte' }]} />
      <section className="pbody tint" data-no-dock="">
        <div className="account">
          <div>
            <h2 className="h m" style={{ marginBottom: 20 }}>
              Mon profil
            </h2>
            <AccountForm
              me={{
                id: me.id,
                email: me.email,
                firstName: me.firstName,
                lastName: me.lastName,
                profession: me.profession,
                specialty: me.specialty,
                practice: me.practice,
                region: me.region,
                interests: (me.interests as string[] | null) ?? [],
                consentActivity: me.consentActivity,
              }}
            />
          </div>
          <div style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
            <div className="panel">
              <h2>Le forum</h2>
              <p style={{ fontSize: 15, color: '#44516A' }}>Votre compte vous connecte directement au forum.</p>
              <a className="btn b1" href={forumUrl() ? '/forum' : '/forum'}>
                Aller sur le forum
                <Arrow />
              </a>
            </div>
            <AccountActions id={me.id} />
          </div>
        </div>
      </section>
    </>
  )
}
