import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'
import { pingIndexNow } from './indexnow'

/**
 * Rafraîchit les pages du site quand un contenu change dans l'administration.
 * Silencieux hors du serveur Next (scripts, import de données).
 */
const refresh = async (paths: string[]) => {
  try {
    const { revalidatePath } = await import('next/cache')
    for (const p of paths) revalidatePath(p)
    revalidatePath('/', 'layout')
  } catch {
    /* hors contexte Next : rien à faire */
  }
}

export const revalidateCollection =
  (base: string): CollectionAfterChangeHook =>
  async ({ doc, req, previousDoc }) => {
    if (req.context?.skipRevalidate) return doc
    await refresh(['/', base, doc?.slug ? `${base}/${doc.slug}` : base, '/sitemap.xml'])
    // Page publiée, ou modifiée alors qu'elle est en ligne (les brouillons ne sont pas signalés)
    if (doc?.slug && doc._status === 'published' && !doc.isExample && !doc.comingSoon && previousDoc?.updatedAt !== doc.updatedAt) pingIndexNow([`${base}/${doc.slug}`, base])
    return doc
  }

export const revalidateCollectionDelete =
  (base: string): CollectionAfterDeleteHook =>
  async ({ doc }) => {
    await refresh(['/', base, doc?.slug ? `${base}/${doc.slug}` : base, '/sitemap.xml'])
    return doc
  }

export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc }) => {
  await refresh(['/'])
  return doc
}
