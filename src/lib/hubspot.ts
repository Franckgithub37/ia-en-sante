/**
 * Synchronisation des inscriptions avec HubSpot.
 *
 * Deux voies, au choix selon les variables d'environnement :
 * 1. HUBSPOT_PORTAL_ID + HUBSPOT_SIGNUP_FORM_GUID : envoi au formulaire HubSpot
 *    (aucune clé secrète, consentement géré par HubSpot, recommandé).
 * 2. HUBSPOT_PRIVATE_APP_TOKEN : création ou mise à jour du contact par l'API CRM,
 *    utilisée aussi pour remonter l'activité (dernière visite, temps passé).
 * Aucune erreur HubSpot ne bloque l'inscription : elle est journalisée.
 */

type ContactInput = {
  email: string
  firstName?: string | null
  lastName?: string | null
  profession?: string | null
  practice?: string | null
  region?: string | null
  newsletter?: boolean | null
  pageUri?: string
  pageName?: string
}

const fetchJson = async (url: string, init: RequestInit) => {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`HubSpot ${res.status} ${await res.text().catch(() => '')}`.slice(0, 400))
  return res.status === 204 ? null : res.json().catch(() => null)
}

export const hubspotEnabled = () =>
  Boolean((process.env.HUBSPOT_PORTAL_ID && process.env.HUBSPOT_SIGNUP_FORM_GUID) || process.env.HUBSPOT_PRIVATE_APP_TOKEN)

export async function submitToHubspot(c: ContactInput, logger?: { error: (m: unknown) => void }) {
  const portal = process.env.HUBSPOT_PORTAL_ID
  const form = process.env.HUBSPOT_SIGNUP_FORM_GUID
  const token = process.env.HUBSPOT_PRIVATE_APP_TOKEN
  const metierProp = process.env.HUBSPOT_PROFESSION_PROPERTY || 'jobtitle'
  try {
    if (portal && form) {
      const fields = [
        { name: 'email', value: c.email },
        c.firstName && { name: 'firstname', value: c.firstName },
        c.lastName && { name: 'lastname', value: c.lastName },
        c.profession && { name: metierProp, value: c.profession },
      ].filter(Boolean)
      await fetchJson(`https://api.hsforms.com/submissions/v3/integration/submit/${portal}/${form}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields,
          context: { pageUri: c.pageUri, pageName: c.pageName ?? 'Inscription IA en santé' },
          legalConsentOptions: c.newsletter
            ? {
                consent: {
                  consentToProcess: true,
                  text: 'J’accepte qu’IA en santé (Elliacare) conserve mes données pour gérer mon compte.',
                  communications: [
                    {
                      value: true,
                      subscriptionTypeId: Number(process.env.HUBSPOT_NEWSLETTER_SUBSCRIPTION_ID || 0),
                      text: 'Je souhaite recevoir la lettre hebdomadaire.',
                    },
                  ].filter((x) => x.subscriptionTypeId > 0),
                },
              }
            : undefined,
        }),
      })
      return 'form'
    }
    if (token) {
      const properties: Record<string, string> = { email: c.email }
      if (c.firstName) properties.firstname = c.firstName
      if (c.lastName) properties.lastname = c.lastName
      if (c.profession) properties[metierProp] = c.profession
      await fetchJson('https://api.hubapi.com/crm/v3/objects/contacts/batch/upsert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ inputs: [{ id: c.email, idProperty: 'email', properties }] }),
      })
      return 'api'
    }
  } catch (err) {
    logger?.error({ err, msg: 'Synchronisation HubSpot impossible' })
  }
  return null
}
