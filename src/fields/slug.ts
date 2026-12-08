import type { Field, FieldHook } from 'payload'

export const slugify = (input: string): string =>
  input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)

const formatSlug =
  (fallback: string): FieldHook =>
  ({ value, data, originalDoc }) => {
    if (typeof value === 'string' && value.trim()) return slugify(value)
    const source = data?.[fallback] ?? originalDoc?.[fallback]
    return typeof source === 'string' ? slugify(source) : value
  }

/** Champ « adresse de la page », généré depuis le titre s'il est vide. */
export const slugField = (fallback = 'title'): Field => ({
  name: 'slug',
  label: 'Adresse de la page (slug)',
  type: 'text',
  index: true,
  unique: true,
  admin: {
    position: 'sidebar',
    description: 'Laissez vide : elle est créée depuis le titre. Ne la changez plus une fois publiée.',
  },
  hooks: { beforeValidate: [formatSlug(fallback)] },
})
