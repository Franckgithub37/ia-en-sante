import type { MetadataRoute } from 'next'
export const dynamic = 'force-dynamic'
import { siteUrl } from '../lib/payload'

export default function robots(): MetadataRoute.Robots {
  const production = process.env.SITE_INDEXABLE === 'true'
  return {
    rules: production
      ? [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/mon-compte', '/connexion', '/mot-de-passe-oublie', '/reinitialiser', '/confirmer', '/forum/sso'] }]
      : [{ userAgent: '*', disallow: '/' }],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  }
}
