import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type StaffRole = 'admin' | 'editor' | 'tester' | 'moderator' | 'automation'

type AnyUser = PayloadRequest['user']

export const isStaff = (user: AnyUser): boolean => Boolean(user && user.collection === 'users')

export const hasRole = (user: AnyUser, ...roles: StaffRole[]): boolean => {
  if (!user || user.collection !== 'users') return false
  const userRoles = ((user as { roles?: StaffRole[] }).roles ?? []) as StaffRole[]
  return userRoles.includes('admin') || roles.some((r) => userRoles.includes(r))
}

export const isMember = (user: AnyUser): boolean => Boolean(user && user.collection === 'members')

/** Lecture publique des contenus publiés, tout pour l'équipe. */
export const publishedOrStaff: Access = ({ req: { user } }) => {
  if (isStaff(user)) return true
  return { _status: { equals: 'published' } }
}

export const anyone: Access = () => true
export const staffOnly: Access = ({ req: { user } }) => isStaff(user)
export const adminOnly: Access = ({ req: { user } }) => hasRole(user, 'admin')

/** Rédaction : admin, rédacteur et compte d'automatisation (n8n). */
export const canWriteContent: Access = ({ req: { user } }) => hasRole(user, 'editor', 'automation')

/** Bancs d'essai : admin, rédacteur, testeur, automatisation. */
export const canWriteTools: Access = ({ req: { user } }) =>
  hasRole(user, 'editor', 'tester', 'automation')

export const adminFieldOnly: FieldAccess = ({ req: { user } }) => hasRole(user, 'admin')
export const staffFieldOnly: FieldAccess = ({ req: { user } }) => isStaff(user)
