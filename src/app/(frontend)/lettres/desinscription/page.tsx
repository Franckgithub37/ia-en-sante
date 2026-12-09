import type { Metadata } from 'next'
import React from 'react'
import { Unsubscribe } from '../../../../components/site/Unsubscribe'
import { PageHead } from '../../../../components/site/ui'
import { pageMeta } from '../../../../lib/seo'

export const metadata: Metadata = pageMeta({ title: 'Se désinscrire des e-mails', path: '/lettres/desinscription', noindex: true })

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ m?: string; t?: string }> }) {
  const { m, t } = await searchParams
  return (
    <>
      <PageHead kicker="Lettre News IA" title="Ne plus recevoir" em="nos e-mails." crumbs={[{ label: 'Désinscription' }]} />
      <section className="pbody tint">
        <div style={{ maxWidth: 640 }}>
          {m && t ? <Unsubscribe m={m} t={t} /> : <p className="empty">Ce lien est incomplet. Vous pouvez choisir ce que vous recevez depuis <a href="/mon-compte">votre compte</a>.</p>}
        </div>
      </section>
    </>
  )
}
