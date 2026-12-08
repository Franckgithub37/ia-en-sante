import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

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
  async ({ doc, req }) => {
    if (req.context?.skipRevalidate) return doc
    await refresh(['/', base, doc?.slug ? `${base}/${doc.slug}` : base, '/sitemap.xml'])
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
