import type { GlobalConfig } from 'payload'
import { canWriteContent } from '../access'
import { revalidateGlobal } from '../lib/revalidate'

/** Textes modifiables de la page d'accueil. Les listes (actualités, bancs d'essai...) se remplissent seules. */
export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Page d’accueil',
  admin: { group: 'Réglages' },
  access: { read: () => true, update: canWriteContent },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Premier écran',
          fields: [
            { name: 'kicker', label: 'Surtitre', type: 'text', defaultValue: 'La première communauté francophone' },
            { name: 'titleLine1', label: 'Titre, ligne 1 (apparaît d’un coup)', type: 'text', defaultValue: 'L’IA en santé,' },
            { name: 'titleLine2', label: 'Titre, ligne 2 (lettre par lettre)', type: 'text', defaultValue: 'entre soignants.' },
            { name: 'lead', label: 'Phrase sous le titre', type: 'text', defaultValue: 'Testée et discutée par celles et ceux qui soignent.' },
            {
              name: 'une',
              label: 'Bandeau « À la une » (3 éléments ; vide : les dernières actualités « À la une »)',
              type: 'array',
              maxRows: 3,
              fields: [
                { name: 'kicker', label: 'Surtitre', type: 'text', required: true },
                { name: 'title', label: 'Titre', type: 'text', required: true },
                { name: 'href', label: 'Lien', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Chiffres',
          fields: [
            { name: 'statsTitle', label: 'Titre', type: 'text', defaultValue: 'L’IA est déjà dans les cabinets et les services.' },
            { name: 'statsTitleEm', label: 'Fin du titre (en orange)', type: 'text', defaultValue: 'Reste à bien s’en servir.' },
            {
              name: 'stats',
              label: 'Chiffres (sourcés et datés)',
              type: 'array',
              maxRows: 3,
              fields: [
                { type: 'row', fields: [
                  { name: 'value', label: 'Valeur', type: 'number', required: true },
                  { name: 'unit', label: 'Unité (%, h...)', type: 'text' },
                  { name: 'gauge', label: 'Jauge (0 à 1)', type: 'number', min: 0, max: 1 },
                ] },
                { name: 'text', label: 'Texte', type: 'text', required: true },
                { name: 'source', label: 'Source et date', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Questions fréquentes',
          fields: [
            {
              name: 'faq',
              label: 'Questions',
              type: 'array',
              fields: [
                { name: 'question', label: 'Question', type: 'text', required: true },
                { name: 'answer', label: 'Réponse', type: 'textarea', required: true },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
}
