/**
 * Données de départ. Ne remplace jamais un contenu existant (recherche par slug).
 * Crée le premier administrateur si SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD sont fournis (sinon : écran de création sur /admin).
 * Appelé par `npm run seed` (développement) ou au démarrage du serveur si SEED_ON_INIT=true.
 */
import fs from 'node:fs'
import path from 'node:path'
import type { Payload } from 'payload'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { PROFESSIONS_SEED, PAGES_SEED, ARTICLES_SEED, VIDEOS_SEED, EPISODES_SEED } from './content'

async function md(payload: Payload, markdown: string) {
  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  return convertMarkdownToLexical({ editorConfig, markdown })
}

async function exists(payload: Payload, collection: 'professions' | 'pages' | 'articles' | 'tools' | 'videos' | 'masterclasses' | 'episodes', slug: string) {
  const r = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 0, draft: true })
  return r.docs[0]
}

async function image(payload: Payload, file: string, alt: string) {
  const p = path.resolve(process.cwd(), 'public/img', file)
  const found = await payload.find({ collection: 'media', where: { filename: { equals: file } }, limit: 1 })
  if (found.docs[0]) return found.docs[0].id
  const data = fs.readFileSync(p)
  const m = await payload.create({ collection: 'media', data: { alt, kind: 'generated' }, file: { data, mimetype: 'image/jpeg', name: file, size: data.length } })
  return m.id
}

export async function seed(payload: Payload) {
  const ctx = { skipRevalidate: true, skipHubspot: true }

  // 1. Administrateur
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  const { totalDocs } = await payload.count({ collection: 'users' })
  if (totalDocs === 0) {
    if (email && password) {
      await payload.create({ collection: 'users', data: { email, password, name: 'Administrateur', roles: ['admin'] } })
      payload.logger.info(`Administrateur créé : ${email}`)
    } else {
      // Sans identifiants : le premier administrateur se crée lui-même sur /admin (écran « Créer le premier utilisateur »)
      payload.logger.warn('Aucun administrateur : à créer sur /admin dès la mise en ligne.')
    }
  }

  // 2. Pages métier
  const profIds: Record<string, number> = {}
  for (const [i, p] of PROFESSIONS_SEED.entries()) {
    const found = await exists(payload, 'professions', p.slug)
    if (found) { profIds[p.slug] = Number(found.id); continue }
    const doc = await payload.create({
      collection: 'professions',
      context: ctx,
      data: {
        name: p.name,
        slug: p.slug,
        headline: p.headline,
        intro: p.intro,
        useCases: p.useCases.map(([title, text]) => ({ title, text })),
        faq: p.faq.map(([question, answer]) => ({ question, answer })),
        order: (i + 1) * 10,
        meta: { title: p.headline, description: p.intro.slice(0, 158) },
      },
    })
    profIds[p.slug] = Number(doc.id)
  }

  // 3. Pages simples (à faire valider)
  for (const p of PAGES_SEED) {
    if (await exists(payload, 'pages', p.slug)) continue
    await payload.create({
      collection: 'pages',
      context: ctx,
      data: { title: p.title, slug: p.slug, intro: p.intro, content: await md(payload, p.markdown), reviewNeeded: true, _status: 'published' },
    })
  }

  // 4. Actualités sourcées (reprises de la maquette validée)
  const covers = ['v6.jpg', 'v3.jpg', 'v1.jpg', 'v4.jpg']
  for (const [i, a] of ARTICLES_SEED.entries()) {
    if (await exists(payload, 'articles', a.slug)) continue
    await payload.create({
      collection: 'articles',
      context: ctx,
      data: {
        title: a.title,
        slug: a.slug,
        excerpt: a.excerpt,
        content: await md(payload, a.markdown),
        whatChanges: a.whatChanges ? await md(payload, a.whatChanges) : undefined,
        category: a.category as 'etude',
        sources: a.sources,
        publishedAt: a.publishedAt,
        professions: a.professions.map((s) => profIds[s]).filter(Boolean),
        cover: await image(payload, covers[i % covers.length], a.coverAlt),
        featured: i < 2,
        _status: 'published',
      },
    })
  }

  // 5. Fiche d'exemple (outil fictif, exclue de Google)
  if (!(await exists(payload, 'tools', 'exemple-scribe-fictif'))) {
    await payload.create({
      collection: 'tools',
      context: ctx,
      data: {
        name: 'Scribe fictif (exemple)',
        slug: 'exemple-scribe-fictif',
        vendor: 'Éditeur fictif',
        summary: 'Fiche d’exemple pour montrer comment se lit un banc d’essai. Cet outil n’existe pas.',
        category: 'scribes',
        pricing: 'Non applicable',
        hosting: 'inconnu',
        tasks: [
          { task: 'Une consultation de médecine générale dictée, puis structurée' },
          { task: 'Un compte rendu d’hospitalisation à partir de notes' },
          { task: 'Un courrier d’adressage relu et prêt à signer' },
        ],
        scores: { utilite: 4, fiabilite: 3, donnees: 5, priseEnMain: 4, prix: 2 },
        strengths: [{ text: 'Exemple : structure claire du compte rendu' }, { text: 'Exemple : prise en main rapide' }],
        limits: [{ text: 'Exemple : relecture indispensable des posologies' }, { text: 'Exemple : prix élevé pour un exercice seul' }],
        testedBy: 'Équipe IA en santé',
        conflicts: 'Fiche fictive, sans éditeur réel.',
        isExample: true,
        _status: 'published',
      } as any,
    })
  }

  // 6. Vidéos annoncées
  for (const [i, v] of VIDEOS_SEED.entries()) {
    if (await exists(payload, 'videos', v.slug)) continue
    await payload.create({
      collection: 'videos',
      context: ctx,
      data: {
        title: v.title,
        slug: v.slug,
        description: v.description,
        audience: v.audience,
        durationMinutes: 3,
        comingSoon: true,
        order: (i + 1) * 10,
        poster: await image(payload, `v${i + 1}.jpg`, v.alt),
        professions: v.professions.map((s) => profIds[s]).filter(Boolean),
        _status: 'published',
      },
    })
  }

  // 7. Masterclass (date à fixer dans l'administration)
  if (!(await exists(payload, 'masterclasses', 'consultation-augmentee'))) {
    await payload.create({
      collection: 'masterclasses',
      context: ctx,
      data: {
        title: 'Consultation augmentée : ce qui marche vraiment',
        slug: 'consultation-augmentee',
        summary: 'Dictée, synthèse, courrier : ce qu’un praticien a gardé, ce qu’il a abandonné, et pourquoi.',
        durationMinutes: 60,
        replayMembersOnly: true,
        cover: await image(payload, 'masterclass.jpg', 'Une médecin présente devant une douzaine de professionnels de santé'),
        professions: [profIds['medecins-generalistes']].filter(Boolean),
        _status: 'published',
      },
    })
  }

  // 8. Épisodes annoncés
  for (const e of EPISODES_SEED) {
    if (await exists(payload, 'episodes', e.slug)) continue
    await payload.create({
      collection: 'episodes',
      context: ctx,
      data: { number: e.number, title: e.title, slug: e.slug, summary: e.summary, audience: e.audience, comingSoon: true, professions: e.professions.map((s) => profIds[s]).filter(Boolean), _status: 'published' },
    })
  }

  payload.logger.info('Données de départ en place.')
}
