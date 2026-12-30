import type { MetadataRoute } from 'next'
import { siteUrl } from '../lib/payload'

export const dynamic = 'force-dynamic'

/**
 * Les pages de compte ne sont pas bloquées ici : elles portent « noindex », que Google doit pouvoir lire.
 * Les images de l'administration (/api/media/file/) sont ouvertes, sinon Google Images et Discover ne les voient pas.
 */
export default function robots(): MetadataRoute.Robots {
  const production = process.env.SITE_INDEXABLE === 'true'
  return {
    rules: production ? [{ userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api/', '/forum/sso'] }] : [{ userAgent: '*', disallow: '/' }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
