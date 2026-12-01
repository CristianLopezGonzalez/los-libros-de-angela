// Resumen mensual por notificación push (Los libros de Angela).
//  · {"accion":"mensual"} — la tarea programada del día 1 (cabecera x-cron-secret): a todos los que tengan avisos activados.
//  · {"accion":"prueba"}  — botón «Enviarme una prueba» (con la sesión del usuario): solo a quien lo pide.
// La sorpresa es sagrada: el resumen de Angela nunca mira las reservas.

import webpush from "npm:web-push@3.6.7"
import { createClient } from "jsr:@supabase/supabase-js@2"

const env = (k: string) => Deno.env.get(k) ?? ""
webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"))
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } })

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...CORS, "Content-Type": "application/json" } })

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
const DAY = 864e5

type Prefs = { newBooks?: boolean; reminders?: boolean; releases?: boolean; readingGoal?: boolean }
type Person = { id: string; is_angela: boolean; notification_prefs: Prefs | null }

/** «A», «A y B», «A, B y C» */
const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} y ${items.at(-1)}`)

/** Días hasta la próxima vez que llegue la fecha «MM-DD». */
function daysUntil(monthDay: string, today: Date) {
  const [m, d] = monthDay.split("-").map(Number)
  let next = Date.UTC(today.getUTCFullYear(), m - 1, d)
  const t = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
  if (next < t) next = Date.UTC(today.getUTCFullYear() + 1, m - 1, d)
  return Math.round((next - t) / DAY)
}

/** Las líneas del resumen de una persona (vacío si este mes no hay nada que contarle). */
async function digest(p: Person, now: Date): Promise<string[]> {
  const prefs = p.notification_prefs ?? {}
  const lines: string[] = []

  if (p.is_angela) {
    if (prefs.releases !== false) {
      const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString().slice(0, 10)
      const to = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).toISOString().slice(0, 10)
      const { data } = await db.from("releases").select("title").gte("release_date", from).lte("release_date", to).order("release_date")
      const titles = (data ?? []).map((r) => `«${r.title}»`)
      if (titles.length === 1) lines.push(`Este mes sale ${titles[0]}.`)
      else if (titles.length > 1) lines.push(`Este mes salen ${titles.length} libros de tu calendario: ${list(titles.slice(0, 3))}${titles.length > 3 ? "…" : ""}.`)
    }
    if (prefs.readingGoal !== false) {
      const year = now.getUTCFullYear()
      const { data: goal } = await db.from("reading_goals").select("books").eq("year", year).maybeSingle()
      if (goal) {
        const { count } = await db.from("readings").select("book_id", { count: "exact", head: true }).eq("status", "leido").gte("finished_at", `${year}-01-01`)
        lines.push(`Reto ${year}: llevas ${count ?? 0} de ${goal.books} libros.`)
      }
    }
    return lines
  }

  if (prefs.newBooks !== false) {
    const since = new Date(now.getTime() - 30 * DAY).toISOString()
    const { count } = await db.from("books").select("id", { count: "exact", head: true }).is("owned_at", null).gte("created_at", since)
    if (count) lines.push(count === 1 ? "Angela ha añadido 1 libro nuevo a su lista." : `Angela ha añadido ${count} libros nuevos a su lista.`)
  }
  if (prefs.reminders !== false) {
    const { count: mine } = await db.from("reservations").select("id", { count: "exact", head: true }).eq("user_id", p.id)
    if (mine) {
      const { data: dates } = await db.from("special_dates").select("label, month_day")
      const soon = (dates ?? []).map((d) => ({ ...d, days: daysUntil(d.month_day, now) })).filter((d) => d.days <= 31).sort((a, b) => a.days - b.days)[0]
      if (soon) {
        const [m, d] = soon.month_day.split("-").map(Number)
        lines.push(`Se acerca ${soon.label} (${d} de ${MONTHS[m - 1]}): tienes ${mine === 1 ? "1 libro reservado" : `${mine} libros reservados`}.`)
      }
    }
  }
  return lines
}

/** Manda la notificación a todos los dispositivos de una persona; borra los que ya no existen. */
async function send(userId: string, title: string, body: string) {
  const { data: subs } = await db.from("push_subscriptions").select("endpoint, p256dh, auth").eq("user_id", userId)
  let sent = 0
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title, body, url: "/" }), { TTL: 3 * 24 * 3600 })
      sent++
    } catch (error) {
      const code = (error as { statusCode?: number }).statusCode
      if (code === 404 || code === 410) await db.from("push_subscriptions").delete().eq("endpoint", s.endpoint)
      else console.error("push", code, (error as Error).message)
    }
  }
  return sent
}

const TITLE = "Tu resumen del mes"

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS })
  const { accion } = await req.json().catch(() => ({}))
  const now = new Date()

  if (accion === "mensual") {
    if (!env("CRON_SECRET") || req.headers.get("x-cron-secret") !== env("CRON_SECRET")) return json({ error: "no autorizado" }, 401)
    const { data: subs } = await db.from("push_subscriptions").select("user_id")
    const ids = [...new Set((subs ?? []).map((s) => s.user_id))]
    const { data: people } = await db.from("profiles").select("id, is_angela, notification_prefs").in("id", ids)
    let sent = 0
    for (const p of (people ?? []) as Person[]) {
      const lines = await digest(p, now)
      if (lines.length) sent += await send(p.id, TITLE, lines.join("\n"))
    }
    return json({ personas: ids.length, enviados: sent })
  }

  if (accion === "prueba") {
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer /, "")
    const { data: auth } = await db.auth.getUser(token)
    if (!auth.user) return json({ error: "no autorizado" }, 401)
    const { data: p } = await db.from("profiles").select("id, is_angela, notification_prefs").eq("id", auth.user.id).maybeSingle()
    if (!p) return json({ error: "no autorizado" }, 401)
    const lines = await digest(p as Person, now)
    const body = lines.length ? lines.join("\n") : "Todo listo: el día 1 de cada mes te llegará aquí tu resumen."
    return json({ enviados: await send(p.id, TITLE, body) })
  }

  return json({ error: "acción desconocida" }, 400)
})
