import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'
import React from 'react'
import { Footer, Header } from '../../components/site/Chrome'
import { Consent } from '../../components/site/Consent'
import { Effects } from '../../components/site/Effects'
import { Tracker } from '../../components/site/Tracker'
import { JsonLd } from '../../components/site/ui'
import { ROBOTS } from '../../lib/seo'
import { getClient, getSettings, listProfessions, siteUrl } from '../../lib/payload'
import './site.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const description = s?.defaultDescription ?? undefined
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: 'IA en santé - la communauté francophone des soignants', template: '%s | IA en santé' },
    description,
    applicationName: 'IA en santé',
    alternates: { canonical: '/' },
    openGraph: { type: 'website', locale: 'fr_FR', siteName: 'IA en santé', description, images: [{ url: '/og.jpg', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image' },
    icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico', sizes: '32x32' }], apple: '/apple-touch-icon.png' },
    verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
    robots: ROBOTS,
    formatDetection: { telephone: false },
  }
}

export const viewport: Viewport = { themeColor: '#0E0E0E', width: 'device-width', initialScale: 1, viewportFit: 'cover' }

// Avant tout affichage : active les animations (sauf mouvement réduit) et pose le consentement « refusé » par défaut.
// Filet de sécurité : si le script principal ne démarre pas, la page s'affiche sans animation.
const boot = `(function(){var d=document.documentElement,m=window.matchMedia;if(!m||!m('(prefers-reduced-motion: reduce)').matches){d.classList.add('js');setTimeout(function(){var h=document.getElementById('top');if(h&&!h.classList.contains('go'))d.classList.remove('js')},4500)}window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});})();`

export default async function FrontLayout({ children }: { children: React.ReactNode }) {
  const [settings, professions] = await Promise.all([getSettings(), listProfessions()])
  let member: { consentActivity?: boolean | null } | null = null
  try {
    const { user } = await (await getClient()).auth({ headers: await headers() })
    if (user && user.collection === 'members') member = user as { consentActivity?: boolean | null }
  } catch {
    member = null
  }
  const url = siteUrl()
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <link rel="preload" href="/fonts/big-shoulders-display-latin-900-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/inter-tight-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="alternate" type="application/rss+xml" title="IA en santé - Actualités" href="/actualites/rss.xml" />
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebSite',
                '@id': `${url}/#site`,
                url,
                name: 'IA en santé',
                inLanguage: 'fr-FR',
                description: settings?.defaultDescription,
                publisher: { '@id': `${url}/#org` },
              },
              {
                '@type': 'Organization',
                '@id': `${url}/#org`,
                name: 'IA en santé',
                url,
                logo: `${url}/icon-512.png`,
                parentOrganization: { '@type': 'Organization', name: settings?.publisher?.name ?? 'Elliacare SAS', url: 'https://www.elliacare.com' },
                sameAs: settings?.social?.length ? settings.social.map((s) => s.url) : undefined,
              },
            ],
          }}
        />
      </head>
      <body>
        <Header loggedIn={Boolean(member)} professions={professions.map((p) => ({ name: p.name, slug: p.slug }))} />
        <main id="contenu">{children}</main>
        <Footer elliacare={settings?.elliacare} publisher={settings?.publisher} loggedIn={Boolean(member)} />
        <Consent />
        <Effects />
        <Tracker enabled={Boolean(member?.consentActivity)} />
      </body>
    </html>
  )
}
