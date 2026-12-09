import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { fr } from '@payloadcms/translations/languages/fr'
import path from 'path'
import { buildConfig } from 'payload'
import { migrations } from './migrations'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Activity } from './collections/Activity'
import { Articles } from './collections/Articles'
import { Episodes } from './collections/Episodes'
import { Masterclasses } from './collections/Masterclasses'
import { Media } from './collections/Media'
import { Newsletters } from './collections/Newsletters'
import { Members } from './collections/Members'
import { Pages } from './collections/Pages'
import { Professions } from './collections/Professions'
import { Tools } from './collections/Tools'
import { Users } from './collections/Users'
import { Videos } from './collections/Videos'
import { Home } from './globals/Home'
import { Settings } from './globals/Settings'
import { purgeOldActivity } from './lib/stats'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const siteURL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

const paths: Record<string, string> = {
  articles: 'actualites',
  tools: 'bancs-essai',
  videos: 'videos',
  masterclasses: 'masterclass',
  episodes: 'podcast',
  professions: 'metiers',
  pages: '',
}

export default buildConfig({
  serverURL: siteURL,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · IA en santé - administration', icons: [{ url: '/favicon.svg', type: 'image/svg+xml' }] },
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      beforeDashboard: ['/components/admin/Dashboard#Dashboard'],
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
    },
    dateFormat: 'dd/MM/yyyy HH:mm',
  },
  i18n: { supportedLanguages: { fr }, fallbackLanguage: 'fr' },
  cookiePrefix: 'iaes',
  csrf: [siteURL],
  cors: [siteURL],
  collections: [Articles, Tools, Videos, Masterclasses, Episodes, Professions, Pages, Media, Members, Activity, Newsletters, Users],
  globals: [Home, Settings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Les migrations sont générées et appliquées au démarrage en production (voir README)
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
    prodMigrations: migrations,
  }),
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || 'contact@ia-en-sante.fr',
        defaultFromName: 'IA en santé',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  sharp,
  upload: { limits: { fileSize: 200 * 1024 * 1024 } },
  plugins: [
    seoPlugin({
      collections: ['articles', 'tools', 'videos', 'masterclasses', 'episodes', 'professions', 'pages'],
      uploadsCollection: 'media',
      tabbedUI: false,
      generateTitle: ({ doc }) => `${(doc as { title?: string; name?: string }).title ?? (doc as { name?: string }).name ?? ''} | IA en santé`,
      generateDescription: ({ doc }) =>
        (doc as { excerpt?: string; summary?: string; intro?: string; description?: string }).excerpt ??
        (doc as { summary?: string }).summary ??
        (doc as { intro?: string }).intro ??
        (doc as { description?: string }).description ??
        '',
      generateURL: ({ doc, collectionConfig }) => {
        const base = paths[collectionConfig?.slug ?? ''] ?? ''
        return `${siteURL}/${base ? base + '/' : ''}${(doc as { slug?: string }).slug ?? ''}`
      },
    }),
  ],
  onInit: async (payload) => {
    // Purge RGPD de l'activité de plus de 13 mois, au démarrage puis chaque jour
    const purge = () => purgeOldActivity(payload).catch((err) => payload.logger.error({ err, msg: 'Purge activité' }))
    if (process.env.NODE_ENV === 'production') {
      void purge()
      setInterval(purge, 24 * 60 * 60 * 1000).unref()
    }
    // Podcast : les 15 derniers épisodes, au démarrage puis chaque jour
    if (process.env.NODE_ENV === 'production' || process.env.PODCAST_SYNC === 'true') {
      const sync = () =>
        import('./lib/podcast-sync')
          .then(({ syncPodcast }) => syncPodcast(payload))
          .catch((err) => payload.logger.error({ err, msg: 'Synchronisation du podcast' }))
      setTimeout(sync, 5000).unref()
      setInterval(sync, 24 * 60 * 60 * 1000).unref()
    }
    // Premier démarrage : contenus de départ et premier administrateur
    if (process.env.SEED_ON_INIT === 'true') {
      const { totalDocs } = await payload.count({ collection: 'users' })
      if (totalDocs === 0) {
        const { seed } = await import('./seed/run')
        await seed(payload).catch((err) => payload.logger.error({ err, msg: 'Données de départ' }))
      }
    }
  },
})
