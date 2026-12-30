'use client'

import { track } from '../../lib/analytics'
import React, { useState } from 'react'
import { PRACTICES, PROFESSIONS, REGIONS, INTERESTS } from '../../lib/constants'

const api = async (path: string, init: RequestInit = {}) => {
  const res = await fetch(path, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...init })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg =
      json?.errors?.[0]?.data?.errors?.[0]?.message ||
      json?.errors?.[0]?.message ||
      json?.message ||
      'Une erreur est survenue. Réessayez dans un instant.'
    throw new Error(translate(String(msg)))
  }
  return json
}

const translate = (m: string) => {
  if (/already registered|already exists|unique/i.test(m)) return 'Un compte existe déjà avec cette adresse. Connectez-vous ou choisissez « mot de passe oublié ».'
  if (/incorrect|invalid credentials|not valid/i.test(m)) return 'Adresse ou mot de passe incorrect.'
  if (/verify/i.test(m)) return 'Confirmez d’abord votre adresse avec le lien reçu par e-mail.'
  if (/locked/i.test(m)) return 'Trop d’essais. Réessayez dans quelques minutes.'
  return m
}

const safeNext = (n?: string | null) => (n && n.startsWith('/') && !n.startsWith('//') && !n.startsWith('/\\') ? n : '/mon-compte')

export function SignupForm({ email, metier, next }: { email?: string; metier?: string; next?: string }) {
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (String(f.get('password')).length < 10) return setMsg({ text: 'Choisissez un mot de passe d’au moins 10 caractères.' })
    if (!f.get('charter')) return setMsg({ text: 'Merci d’accepter la charte de la communauté.' })
    setBusy(true)
    setMsg(null)
    try {
      const body = {
        email: String(f.get('email')).trim().toLowerCase(),
        password: String(f.get('password')),
        firstName: String(f.get('firstName')).trim(),
        lastName: String(f.get('lastName')).trim(),
        profession: f.get('profession'),
        practice: f.get('practice') || undefined,
        region: f.get('region') || undefined,
        interests: f.getAll('interests').map(String),
        consentActivity: Boolean(f.get('consentActivity')),
        source: typeof document !== 'undefined' ? document.referrer.slice(0, 200) || 'direct' : 'direct',
      }
      const created = await api('/api/members', { method: 'POST', body: JSON.stringify(body) })
      track('sign_up', { method: 'email', metier: String(body.profession ?? '') })
      try {
        await api('/api/members/login', { method: 'POST', body: JSON.stringify({ email: body.email, password: body.password }) })
        window.location.href = safeNext(next)
      } catch {
        setMsg({ ok: true, text: created?.message && /verif/i.test(created.message) ? 'Compte créé. Confirmez votre adresse avec le lien que nous venons de vous envoyer.' : 'Compte créé. Confirmez votre adresse avec le lien reçu par e-mail, puis connectez-vous.' })
      }
    } catch (err) {
      setMsg({ text: (err as Error).message })
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="fbox" onSubmit={onSubmit} noValidate>
      <div className="row">
        <label>
          Prénom
          <input name="firstName" autoComplete="given-name" required />
        </label>
        <label>
          Nom
          <input name="lastName" autoComplete="family-name" required />
        </label>
      </div>
      <label>
        Adresse e-mail professionnelle
        <input name="email" type="email" autoComplete="email" defaultValue={email} required />
      </label>
      <label>
        Mot de passe (10 caractères minimum)
        <input name="password" type="password" autoComplete="new-password" minLength={10} required />
      </label>
      <div className="row">
        <label>
          Métier
          <select name="profession" defaultValue={metier && PROFESSIONS.some((p) => p.value === metier) ? metier : 'medecin-generaliste'}>
            {PROFESSIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Mode d’exercice
          <select name="practice" defaultValue="">
            <option value="">Choisir</option>
            {PRACTICES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Région ou pays
        <select name="region" defaultValue="">
          <option value="">Choisir</option>
          {REGIONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </label>
      <label className="check">
        <input type="checkbox" name="charter" value="1" required />
        <span>
          J’accepte la <a href="/charte" target="_blank">charte</a> et les <a href="/regles-du-forum" target="_blank">règles du forum</a>, dont la règle d’or : aucune donnée de patient.
        </span>
      </label>
      <fieldset className="opts">
        <legend>Ce que je reçois par e-mail</legend>
        <p className="hint">Les nouveautés sont envoyées aux membres inscrits uniquement. Cochez ce qui vous intéresse, modifiable à tout moment depuis votre compte.</p>
        {INTERESTS.map((o) => (
          <label className="check" key={o.value}>
            <input type="checkbox" name="interests" value={o.value} defaultChecked />
            <span>{o.label}</span>
          </label>
        ))}
      </fieldset>
      <label className="check">
        <input type="checkbox" name="consentActivity" value="1" />
        <span>
          J’accepte que mon activité sur la plateforme (pages consultées, temps passé) soit mesurée pour améliorer les contenus. Facultatif, modifiable à tout moment. <a href="/confidentialite" target="_blank">En savoir plus</a>
        </span>
      </label>
      <button className="btn b3" type="submit" disabled={busy}>
        {busy ? 'Création du compte…' : 'Créer mon compte gratuit'}
      </button>
      <p className={`notice${msg?.ok ? ' ok' : ''}`} role="status" aria-live="polite">
        {msg?.text}
      </p>
      <p className="hint">
        Déjà membre ? <a href={`/connexion${next ? `?suite=${encodeURIComponent(next)}` : ''}`}>Se connecter</a>
      </p>
    </form>
  )
}

export function LoginForm({ next }: { next?: string }) {
  const [msg, setMsg] = useState<string>('')
  const [busy, setBusy] = useState(false)
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true)
    setMsg('')
    try {
      await api('/api/members/login', { method: 'POST', body: JSON.stringify({ email: String(f.get('email')).trim().toLowerCase(), password: f.get('password') }) })
      track('login', { method: 'email' })
      window.location.href = safeNext(next)
    } catch (err) {
      setMsg((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="fbox" onSubmit={onSubmit}>
      <label>
        Adresse e-mail
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Mot de passe
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <button className="btn b3" type="submit" disabled={busy}>
        {busy ? 'Connexion…' : 'Se connecter'}
      </button>
      <p className="notice" role="status" aria-live="polite">
        {msg}
      </p>
      <p className="hint">
        <a href="/mot-de-passe-oublie">Mot de passe oublié ?</a> · Pas encore membre ? <a href={`/rejoindre${next ? `?suite=${encodeURIComponent(next)}` : ''}`}>Rejoindre gratuitement</a>
      </p>
    </form>
  )
}

export function ForgotForm() {
  const [done, setDone] = useState(false)
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    await api('/api/members/forgot-password', { method: 'POST', body: JSON.stringify({ email: String(f.get('email')).trim().toLowerCase() }) }).catch(() => null)
    setDone(true)
  }
  return (
    <form className="fbox" onSubmit={onSubmit}>
      <label>
        Adresse e-mail du compte
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <button className="btn b3" type="submit">
        Recevoir le lien
      </button>
      <p className="notice ok" role="status" aria-live="polite">
        {done ? 'Si un compte existe avec cette adresse, un lien vient de vous être envoyé.' : ''}
      </p>
    </form>
  )
}

export function ResetForm({ token }: { token: string }) {
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null)
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (String(f.get('password')).length < 10) return setMsg({ text: 'Au moins 10 caractères.' })
    try {
      await api('/api/members/reset-password', { method: 'POST', body: JSON.stringify({ token, password: f.get('password') }) })
      setMsg({ ok: true, text: 'Mot de passe modifié. Vous êtes connecté.' })
      setTimeout(() => (window.location.href = '/mon-compte'), 1200)
    } catch (err) {
      setMsg({ text: (err as Error).message })
    }
  }
  return (
    <form className="fbox" onSubmit={onSubmit}>
      <label>
        Nouveau mot de passe (10 caractères minimum)
        <input name="password" type="password" autoComplete="new-password" minLength={10} required />
      </label>
      <button className="btn b3" type="submit">
        Enregistrer
      </button>
      <p className={`notice${msg?.ok ? ' ok' : ''}`} role="status" aria-live="polite">
        {msg?.text}
      </p>
    </form>
  )
}

export function VerifyAccount({ token }: { token: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'ko'>('idle')
  React.useEffect(() => {
    api(`/api/members/verify/${encodeURIComponent(token)}`, { method: 'POST' })
      .then(() => setState('ok'))
      .catch(() => setState('ko'))
  }, [token])
  return (
    <p className={`notice${state === 'ok' ? ' ok' : ''}`} role="status">
      {state === 'idle' ? 'Vérification en cours…' : state === 'ok' ? 'Adresse confirmée. Vous pouvez vous connecter.' : 'Ce lien n’est plus valable. Connectez-vous ou demandez un nouveau lien.'}
      {state !== 'idle' && (
        <>
          {' '}
          <a href="/connexion">Se connecter</a>
        </>
      )}
    </p>
  )
}

type Me = {
  id: number | string
  email: string
  firstName: string
  lastName: string
  profession: string
  specialty?: string | null
  practice?: string | null
  region?: string | null
  interests?: string[] | null
  consentActivity?: boolean | null
}

export function AccountForm({ me }: { me: Me }) {
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null)
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    try {
      await api(`/api/members/${me.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          firstName: f.get('firstName'),
          lastName: f.get('lastName'),
          profession: f.get('profession'),
          specialty: f.get('specialty') || null,
          practice: f.get('practice') || null,
          region: f.get('region') || null,
          interests: f.getAll('interests').map(String),
          consentActivity: Boolean(f.get('consentActivity')),
        }),
      })
      setMsg({ ok: true, text: 'Modifications enregistrées.' })
    } catch (err) {
      setMsg({ text: (err as Error).message })
    }
  }
  return (
    <form className="fbox" onSubmit={onSubmit}>
      <div className="row">
        <label>
          Prénom
          <input name="firstName" defaultValue={me.firstName} required />
        </label>
        <label>
          Nom
          <input name="lastName" defaultValue={me.lastName} required />
        </label>
      </div>
      <div className="row">
        <label>
          Métier
          <select name="profession" defaultValue={me.profession}>
            {PROFESSIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Spécialité
          <input name="specialty" defaultValue={me.specialty ?? ''} />
        </label>
      </div>
      <div className="row">
        <label>
          Mode d’exercice
          <select name="practice" defaultValue={me.practice ?? ''}>
            <option value="">Non précisé</option>
            {PRACTICES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Région ou pays
          <select name="region" defaultValue={me.region ?? ''}>
            <option value="">Non précisé</option>
            {REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="opts">
        <legend>Ce que je reçois par e-mail</legend>
        {INTERESTS.map((o) => (
          <label className="check" key={o.value}>
            <input type="checkbox" name="interests" value={o.value} defaultChecked={Boolean(me.interests?.includes(o.value))} />
            <span>{o.label}</span>
          </label>
        ))}
      </fieldset>
      <label className="check">
        <input type="checkbox" name="consentActivity" value="1" defaultChecked={Boolean(me.consentActivity)} />
        <span>J’accepte la mesure de mon activité sur la plateforme (pages consultées, temps passé).</span>
      </label>
      <button className="btn b3" type="submit">
        Enregistrer
      </button>
      <p className={`notice${msg?.ok ? ' ok' : ''}`} role="status" aria-live="polite">
        {msg?.text}
      </p>
    </form>
  )
}

export function AccountActions({ id }: { id: number | string }) {
  const [confirm, setConfirm] = useState(false)
  const logout = async () => {
    await api('/api/members/logout', { method: 'POST' }).catch(() => null)
    window.location.href = '/'
  }
  const remove = async () => {
    await api(`/api/members/${id}`, { method: 'DELETE' }).catch(() => null)
    await api('/api/members/logout', { method: 'POST' }).catch(() => null)
    window.location.href = '/?compte=supprime'
  }
  return (
    <div className="panel" style={{ display: 'grid', gap: 12 }}>
      <h2>Mon compte</h2>
      <a className="btn b2" style={{ color: 'var(--ink)' }} href="/api/members/mes-donnees">
        Télécharger mes données
      </a>
      <button type="button" className="btn b3" onClick={logout}>
        Se déconnecter
      </button>
      {confirm ? (
        <button type="button" className="btn b1" onClick={remove}>
          Confirmer la suppression définitive
        </button>
      ) : (
        <button type="button" className="btn b2" style={{ color: 'var(--ink)' }} onClick={() => setConfirm(true)}>
          Supprimer mon compte
        </button>
      )}
      {confirm && <p className="hint">Votre compte et votre historique d’activité seront effacés. Vos messages sur le forum restent anonymisés.</p>}
    </div>
  )
}
