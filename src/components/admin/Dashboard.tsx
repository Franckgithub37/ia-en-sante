import type { Payload } from 'payload'
import React from 'react'
import { PROFESSIONS, REGIONS, labelOf } from '../../lib/constants'
import { dashboardStats } from '../../lib/stats'

type Props = { payload: Payload; user?: { collection?: string; roles?: string[] } | null }

const box: React.CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 4,
  padding: '16px 18px',
  background: 'var(--theme-elevation-0)',
}
const big: React.CSSProperties = { fontSize: 34, fontWeight: 800, lineHeight: 1, margin: '6px 0 4px' }
const small: React.CSSProperties = { fontSize: 12.5, color: 'var(--theme-elevation-600)' }

function Bars({ data, label }: { data: { day: string; value: number }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const w = 600
  const h = 120
  const bw = w / data.length
  return (
    <figure style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${w} ${h + 18}`} role="img" aria-label={label} style={{ width: '100%', height: 'auto' }}>
        {data.map((d, i) => {
          const bh = Math.round((d.value / max) * h)
          return (
            <g key={d.day}>
              <title>{`${d.day.split('-').reverse().join('/')} : ${d.value}`}</title>
              <rect x={i * bw + 2} y={h - bh} width={bw - 4} height={Math.max(bh, d.value ? 2 : 0)} fill="#FF7A1A" />
            </g>
          )
        })}
        <line x1="0" x2={w} y1={h + 0.5} y2={h + 0.5} stroke="currentColor" opacity=".25" />
        <text x="0" y={h + 15} fontSize="11" fill="currentColor" opacity=".6">{data[0]?.day.split('-').reverse().join('/')}</text>
        <text x={w} y={h + 15} fontSize="11" fill="currentColor" opacity=".6" textAnchor="end">aujourd’hui</text>
      </svg>
    </figure>
  )
}

/** Tableau de bord des adhérents, affiché en tête de l'administration. */
export async function Dashboard({ payload, user }: Props) {
  if (!user || user.collection !== 'users') return null
  let s: Awaited<ReturnType<typeof dashboardStats>> | null = null
  try {
    s = await dashboardStats(payload)
  } catch (err) {
    payload.logger.error({ err, msg: 'Tableau de bord' })
  }
  if (!s) return <p style={small}>Statistiques indisponibles pour le moment.</p>

  const kpis: [string, string | number, string][] = [
    ['Membres', s.total, `+${s.new7} en 7 jours, +${s.new30} en 30 jours`],
    ['Actifs aujourd’hui', s.dau, `${s.wau} sur 7 jours, ${s.mau} sur 30 jours`],
    ['Rétention à J+7', s.retention7 === null ? '-' : `${s.retention7} %`, 'revenus au moins une fois après une semaine'],
    ['Rétention à J+30', s.retention30 === null ? '-' : `${s.retention30} %`, 'revenus après un mois'],
    ['Temps par jour et par membre', `${s.avgDailyMinutes} min`, 'moyenne sur 30 jours, temps onglet visible'],
    ['Lettre hebdomadaire', s.newsletter, `${s.consent} ${s.consent > 1 ? 'membres ont' : 'membre a'} accepté la mesure d’activité`],
  ]

  return (
    <section style={{ marginBottom: 32 }} aria-label="Tableau de bord des adhérents">
      <h2 style={{ fontSize: 22, margin: '0 0 14px' }}>Tableau de bord des adhérents</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: 12 }}>
        {kpis.map(([t, v, sub]) => (
          <div key={t} style={box}>
            <div style={small}>{t}</div>
            <div style={big}>{v}</div>
            <div style={small}>{sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: 12, marginTop: 12 }}>
        <div style={box}>
          <div style={small}>Inscriptions par jour (30 jours)</div>
          <Bars label="Inscriptions par jour" data={s.signups.map((d) => ({ day: d.day, value: d.count }))} />
        </div>
        <div style={box}>
          <div style={small}>Membres actifs par jour (30 jours, membres ayant accepté la mesure)</div>
          <Bars label="Membres actifs par jour" data={s.activeByDay.map((d) => ({ day: d.day, value: d.count }))} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: 12, marginTop: 12 }}>
        <div style={box}>
          <div style={small}>Membres par métier</div>
          <table style={{ width: '100%', marginTop: 8, fontSize: 13.5, borderCollapse: 'collapse' }}>
            <tbody>
              {s.professions.map((p) => (
                <tr key={p.profession} style={{ borderTop: '1px solid var(--theme-elevation-100)' }}>
                  <td style={{ padding: '5px 0' }}>{labelOf(PROFESSIONS, p.profession)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{p.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={box}>
          <div style={small}>Pages les plus consultées par les membres (30 jours)</div>
          <table style={{ width: '100%', marginTop: 8, fontSize: 13.5, borderCollapse: 'collapse' }}>
            <tbody>
              {s.topPages.length === 0 && (
                <tr><td style={{ padding: '5px 0' }}>Pas encore de données.</td></tr>
              )}
              {s.topPages.map((p) => (
                <tr key={p.path} style={{ borderTop: '1px solid var(--theme-elevation-100)' }}>
                  <td style={{ padding: '5px 0', wordBreak: 'break-all' }}>{p.path}</td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{p.views} vues · {p.minutes} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <form action="/api/members/export" method="get" style={{ ...box, marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'end' }}>
        <div style={{ ...small, width: '100%' }}>Exporter les membres (fichier Excel, CSV) avec leur activité sur 30 jours</div>
        <label style={{ display: 'grid', gap: 4, fontSize: 13 }}>
          Métier
          <select name="profession" defaultValue="">
            <option value="">Tous</option>
            {PROFESSIONS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </label>
        <label style={{ display: 'grid', gap: 4, fontSize: 13 }}>
          Région
          <select name="region" defaultValue="">
            <option value="">Toutes</option>
            {REGIONS.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </label>
        <label style={{ display: 'grid', gap: 4, fontSize: 13 }}>
          Inscrits depuis le
          <input type="date" name="since" />
        </label>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 13 }}>
          <input type="checkbox" name="newsletter" value="1" /> Abonnés à la lettre uniquement
        </label>
        <button type="submit" className="btn btn--style-primary btn--size-small" style={{ margin: 0 }}>
          Télécharger
        </button>
      </form>
      <p style={{ ...small, marginTop: 8 }}>
        Mesure d’audience globale (visiteurs anonymes, sources de trafic, recherches Google) : Google Analytics 4 et Search Console.
        Le suivi individuel ne concerne que les membres qui l’ont accepté ; il est purgé après 13 mois.
      </p>
    </section>
  )
}
