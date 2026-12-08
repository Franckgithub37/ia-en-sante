import type { Payload } from 'payload'
import { sql } from '@payloadcms/db-postgres'

type Row = Record<string, unknown>

const run = async (payload: Payload, query: ReturnType<typeof sql>): Promise<Row[]> => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = (payload.db as any).drizzle
  const res = await db.execute(query)
  return (res?.rows ?? res ?? []) as Row[]
}

const num = (v: unknown) => Number(v ?? 0) || 0

/** Activité par membre sur les N derniers jours : nombre de pages vues et temps actif. */
export async function memberActivity(payload: Payload, days = 30) {
  const rows = await run(
    payload,
    sql`select member_id, count(*)::int as views, coalesce(sum(seconds),0)::int as seconds
        from activity where created_at >= now() - (${days} || ' days')::interval group by member_id`,
  )
  const map = new Map<string, { views: number; seconds: number }>()
  for (const r of rows) map.set(String(r.member_id), { views: num(r.views), seconds: num(r.seconds) })
  return map
}

export type DashboardStats = Awaited<ReturnType<typeof dashboardStats>>

/** Indicateurs du tableau de bord de l'administration. */
export async function dashboardStats(payload: Payload) {
  const [totals] = await run(
    payload,
    sql`select
          count(*)::int as total,
          count(*) filter (where created_at >= now() - interval '7 days')::int as new7,
          count(*) filter (where created_at >= now() - interval '30 days')::int as new30,
          count(*) filter (where newsletter)::int as newsletter,
          count(*) filter (where consent_activity)::int as consent,
          count(*) filter (where last_seen_at >= now() - interval '1 day')::int as dau,
          count(*) filter (where last_seen_at >= now() - interval '7 days')::int as wau,
          count(*) filter (where last_seen_at >= now() - interval '30 days')::int as mau
        from members`,
  )
  const signups = await run(
    payload,
    sql`select to_char(d, 'YYYY-MM-DD') as day, coalesce(c, 0)::int as count
        from generate_series(date_trunc('day', now()) - interval '29 days', date_trunc('day', now()), interval '1 day') d
        left join (select date_trunc('day', created_at) as day, count(*) c from members group by 1) m on m.day = d
        order by d`,
  )
  const activeByDay = await run(
    payload,
    sql`select to_char(d, 'YYYY-MM-DD') as day, coalesce(c, 0)::int as count, coalesce(s, 0)::int as seconds
        from generate_series(date_trunc('day', now()) - interval '29 days', date_trunc('day', now()), interval '1 day') d
        left join (select date_trunc('day', created_at) as day, count(distinct member_id) c, sum(seconds) s from activity group by 1) a on a.day = d
        order by d`,
  )
  // Rétention : part des inscrits d'une cohorte revenus au moins une fois après J+7 / J+30
  const [retention] = await run(
    payload,
    sql`with c as (select id, created_at from members where created_at < now() - interval '7 days')
        select
          (select count(*) from c)::int as cohort7,
          (select count(distinct c.id) from c join activity a on a.member_id = c.id and a.created_at >= c.created_at + interval '7 days')::int as back7,
          (select count(*) from members where created_at < now() - interval '30 days')::int as cohort30,
          (select count(distinct m.id) from members m join activity a on a.member_id = m.id and a.created_at >= m.created_at + interval '30 days' where m.created_at < now() - interval '30 days')::int as back30`,
  )
  const [time] = await run(
    payload,
    sql`select coalesce(avg(s), 0)::int as avg_session_seconds from (
          select member_id, date_trunc('day', created_at), sum(seconds) s from activity
          where created_at >= now() - interval '30 days' group by 1, 2) t`,
  )
  const professions = await run(payload, sql`select profession, count(*)::int as count from members group by 1 order by 2 desc`)
  const topPages = await run(
    payload,
    sql`select path, count(*)::int as views, coalesce(sum(seconds), 0)::int as seconds from activity
        where created_at >= now() - interval '30 days' group by 1 order by 2 desc limit 10`,
  )
  const pct = (a: unknown, b: unknown) => (num(b) ? Math.round((num(a) / num(b)) * 100) : null)
  return {
    total: num(totals?.total),
    new7: num(totals?.new7),
    new30: num(totals?.new30),
    newsletter: num(totals?.newsletter),
    consent: num(totals?.consent),
    dau: num(totals?.dau),
    wau: num(totals?.wau),
    mau: num(totals?.mau),
    retention7: pct(retention?.back7, retention?.cohort7),
    retention30: pct(retention?.back30, retention?.cohort30),
    avgDailyMinutes: Math.round(num(time?.avg_session_seconds) / 6) / 10,
    signups: signups.map((r) => ({ day: String(r.day), count: num(r.count) })),
    activeByDay: activeByDay.map((r) => ({ day: String(r.day), count: num(r.count), minutes: Math.round(num(r.seconds) / 60) })),
    professions: professions.map((r) => ({ profession: String(r.profession ?? 'inconnu'), count: num(r.count) })),
    topPages: topPages.map((r) => ({ path: String(r.path), views: num(r.views), minutes: Math.round(num(r.seconds) / 60) })),
  }
}

/** Purge RGPD : l'activité de plus de 13 mois est supprimée. */
export async function purgeOldActivity(payload: Payload) {
  await run(payload, sql`delete from activity where created_at < now() - interval '13 months'`)
}
