import type { CollectionConfig } from 'payload'
import { adminFieldOnly, hasRole, isStaff } from '../access'

/**
 * L'équipe qui fait vivre le site (accès à l'administration).
 * Les membres de la communauté sont dans la collection « Membres ».
 */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Membre de l’équipe', plural: 'Équipe' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'roles', 'updatedAt'],
    group: 'Réglages',
    description:
      'Personnes qui ont accès à l’administration. Le rôle « Automatisation » sert au compte technique de n8n (clé d’API).',
  },
  auth: {
    useAPIKey: true,
    tokenExpiration: 60 * 60 * 12,
    maxLoginAttempts: 8,
    lockTime: 15 * 60 * 1000,
  },
  access: {
    admin: ({ req: { user } }) => hasRole(user, 'editor', 'tester', 'moderator'),
    read: ({ req: { user } }) => isStaff(user),
    create: ({ req: { user } }) => hasRole(user, 'admin'),
    update: ({ req: { user }, id }) => hasRole(user, 'admin') || (isStaff(user) && user?.id === id),
    delete: ({ req: { user } }) => hasRole(user, 'admin'),
  },
  hooks: {
    beforeChange: [
      // Le tout premier compte créé (écran « Créer le premier utilisateur ») devient administrateur
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req, overrideAccess: true })
          if (totalDocs === 0) data.roles = ['admin']
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', label: 'Nom affiché', type: 'text', required: true },
    {
      name: 'roles',
      label: 'Rôles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      saveToJWT: true,
      access: { update: adminFieldOnly, create: adminFieldOnly },
      options: [
        { label: 'Administrateur (tout)', value: 'admin' },
        { label: 'Rédacteur (actualités, vidéos, masterclass, podcast, pages)', value: 'editor' },
        { label: 'Testeur (bancs d’essai)', value: 'tester' },
        { label: 'Modérateur (membres, forum)', value: 'moderator' },
        { label: 'Automatisation (n8n, clé d’API)', value: 'automation' },
      ],
    },
    {
      name: 'bio',
      label: 'Présentation courte (signature des articles et des bancs d’essai)',
      type: 'textarea',
    },
  ],
}
