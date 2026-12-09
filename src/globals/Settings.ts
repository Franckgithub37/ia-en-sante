import type { GlobalConfig } from 'payload'
import { adminOnly } from '../access'
import { revalidateGlobal } from '../lib/revalidate'

/** Réglages généraux du site. Les identifiants techniques sensibles restent dans les variables d'environnement. */
export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Réglages du site',
  admin: { group: 'Réglages' },
  access: { read: () => true, update: adminOnly },
  fields: [
    { name: 'siteName', label: 'Nom du site', type: 'text', defaultValue: 'IA en santé' },
    {
      name: 'defaultDescription',
      label: 'Description par défaut (Google)',
      type: 'textarea',
      defaultValue:
        'IA en santé, la communauté francophone des soignants : bancs d’essai d’outils, forum, astuces vidéo, actualités, masterclass et podcast sur l’intelligence artificielle en santé.',
    },
    { name: 'defaultImage', label: 'Image de partage par défaut (1200 x 630)', type: 'upload', relationTo: 'media' },
    { name: 'contactEmail', label: 'Adresse de contact', type: 'email', defaultValue: 'contact@ia-en-sante.fr' },
    {
      name: 'social',
      label: 'Réseaux sociaux',
      type: 'array',
      fields: [
        { name: 'label', label: 'Nom', type: 'text', required: true },
        { name: 'url', label: 'Lien', type: 'text', required: true },
      ],
    },
    {
      name: 'publisher',
      label: 'Éditeur (mentions légales et données structurées)',
      type: 'group',
      fields: [
        { name: 'name', label: 'Raison sociale', type: 'text', defaultValue: 'Elliacare SAS' },
        { name: 'address', label: 'Adresse', type: 'text', defaultValue: '60 rue François 1er, 75008 Paris' },
        { name: 'siret', label: 'SIRET', type: 'text', defaultValue: '993 318 666 00019' },
        { name: 'director', label: 'Directeur de la publication', type: 'text' },
        { name: 'dpoEmail', label: 'Contact données personnelles', type: 'email', defaultValue: 'contact@elliacare.com' },
      ],
    },
    {
      name: 'elliacare',
      label: 'Encart Elliacare (discret, bas de page)',
      type: 'group',
      fields: [
        { name: 'text', label: 'Texte', type: 'textarea', defaultValue: 'Pour aller plus loin, Elliacare propose des formations courtes à l’IA, conçues par et pour les soignants. Organisme certifié Qualiopi.' },
        { name: 'url', label: 'Lien', type: 'text', defaultValue: 'https://www.elliacare.com' },
      ],
    },
    {
      name: 'podcast',
      label: 'Podcast',
      type: 'group',
      fields: [
        { name: 'title', label: 'Nom du podcast', type: 'text', defaultValue: 'Santé et IA, le podcast de l’innovation médicale' },
        { name: 'host', label: 'Animé par', type: 'text', defaultValue: 'Dr Lounes Bensid, radiologue, cofondateur d’Elliacare' },
        { name: 'showUrl', label: 'Lien Spotify de l’émission', type: 'text', defaultValue: 'https://open.spotify.com/show/5HcecevdIxXfdsXTIg91Wf' },
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
}
