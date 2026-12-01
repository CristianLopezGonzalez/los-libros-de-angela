import { useSyncExternalStore } from "react"
import { toast } from "sonner"

import { getAuth, subscribeAuth, type Session } from "@/lib/auth"
import type { NotificationPrefs, Profile, Release, Reservation, SpecialDate } from "@/lib/data"
import { supabase } from "@/lib/supabase"

/*
 * El resto de datos de la app en Supabase: reservas, calendario de salidas, fechas especiales,
 * retos de lectura y el perfil (con sus avisos). Igual que con los libros, las pantallas usan
 * [lista, setLista]; cada cambio se ve al momento y aquí se manda a Supabase solo lo que ha cambiado.
 */

/* ───────── Piezas comunes ───────── */

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

function explain(error: unknown) {
  const message = (error as { message?: string })?.message ?? ""
  if (message.includes("row-level security") || message.includes("permission")) return "No tienes permiso para hacer este cambio."
  return "No se ha podido guardar el cambio. Revisa la conexión y vuelve a probar."
}

let queue: Promise<unknown> = Promise.resolve()
function enqueue(task: () => Promise<void>, onError: () => Promise<void> | void) {
  queue = queue.then(task).catch(async (error) => {
    toast.error(explain(error))
    await onError()
  })
}

/** Sube una imagen nueva (data URL) a Storage y devuelve su URL pública. Las URL que ya existen se dejan igual. */
export async function uploadImage(bucket: "book-photos" | "avatars", folder: string, src: string | null) {
  if (!src || !src.startsWith("data:")) return src
  const blob = await (await fetch(src)).blob()
  const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg"
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: blob.type, upsert: false })
  if (error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

/** Un almacén pequeño que se puede leer desde React y desde fuera. */
function createStore<T>(initial: T) {
  let value = initial
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: T) {
      value = next
      listeners.forEach((l) => l())
    },
    subscribe(l: () => void) {
      listeners.add(l)
      return () => listeners.delete(l)
    },
  }
}

type TableSpec<T extends { id: string }, R extends { id: string }> = {
  table: string
  load: () => PromiseLike<{ data: R[] | null; error: unknown }>
  fromRow: (row: R) => T
  toRow: (item: T) => Promise<R> | R
  /** Solo se carga si quien ha entrado cumple esto (por ejemplo, solo Angela). */
  when?: (session: Session) => boolean
}

/**
 * Lista sincronizada con una tabla de Supabase (filas con `id`).
 * Las altas y cambios van con `upsert`; las bajas, con `delete`.
 */
function createRemoteTable<T extends { id: string }, R extends { id: string }>(spec: TableSpec<T, R>) {
  const store = createStore<T[]>([])

  async function reload() {
    const auth = getAuth()
    if (auth.status !== "signedIn" || (spec.when && !spec.when(auth.session))) return store.set([])
    const { data, error } = await spec.load()
    if (error) {
      toast.error("No se han podido cargar algunos datos", { description: "Revisa la conexión y recarga la página." })
      return
    }
    store.set((data ?? []).map(spec.fromRow))
  }

  function setList(update: T[] | ((prev: T[]) => T[])): boolean {
    const prev = store.get()
    const next = typeof update === "function" ? update(prev) : update
    if (next === prev) return true
    store.set(next)
    enqueue(async () => {
      const removed = prev.filter((p) => !next.some((n) => n.id === p.id)).map((p) => p.id)
      const changed = next.filter((n) => !same(prev.find((p) => p.id === n.id), n))
      if (removed.length) {
        const { error } = await supabase.from(spec.table as never).delete().in("id", removed)
        if (error) throw error
      }
      if (changed.length) {
        const rows = await Promise.all(changed.map(spec.toRow))
        const { error } = await supabase.from(spec.table as never).upsert(rows as never)
        if (error) throw error
        // Si al guardar ha cambiado algo (fotos subidas), se refleja lo que quedó en el servidor.
        const saved = rows.map(spec.fromRow)
        store.set(store.get().map((item) => saved.find((s) => s.id === item.id) ?? item))
      }
    }, reload)
    return true
  }

  const use = () => [useSyncExternalStore(store.subscribe, store.get), setList] as const
  return { use, reload, clear: () => store.set([]) }
}

/* ───────── Calendario de salidas ───────── */

type ReleaseRow = { id: string; title: string; author: string; photo: string | null; release_date: string; link: string | null }
export const releasesTable = createRemoteTable<Release, ReleaseRow>({
  table: "releases",
  load: () => supabase.from("releases").select("id, title, author, photo, release_date, link").order("release_date"),
  fromRow: (r) => ({ id: r.id, title: r.title, author: r.author, photo: r.photo, date: r.release_date, link: r.link }),
  toRow: async (r) => ({
    id: r.id,
    title: r.title,
    author: r.author,
    photo: await uploadImage("book-photos", `salidas/${r.id}`, r.photo),
    release_date: r.date,
    link: r.link,
  }),
})

/* ───────── Fechas especiales ───────── */

type DateRow = { id: string; label: string; month_day: string }
export const specialDatesTable = createRemoteTable<SpecialDate, DateRow>({
  table: "special_dates",
  load: () => supabase.from("special_dates").select("id, label, month_day").order("month_day"),
  fromRow: (r) => ({ id: r.id, label: r.label, date: r.month_day }),
  toRow: (d) => ({ id: d.id, label: d.label, month_day: d.date }),
})

/* ───────── Retos de lectura (solo Angela) ───────── */

/** Reto por año, como `{ "2026": 24 }`. La tabla reading_goals usa el año como clave. */
const goalsStore = createStore<Record<string, number>>({})

async function reloadGoals() {
  const auth = getAuth()
  if (auth.status !== "signedIn" || auth.session.viewer !== "angela") return goalsStore.set({})
  const { data, error } = await supabase.from("reading_goals").select("year, books")
  if (!error) goalsStore.set(Object.fromEntries((data ?? []).map((g) => [String(g.year), g.books])))
}

export function useReadingGoals() {
  const goals = useSyncExternalStore(goalsStore.subscribe, goalsStore.get)
  function setGoals(next: Record<string, number>) {
    const prev = goalsStore.get()
    goalsStore.set(next)
    enqueue(async () => {
      const changed = Object.entries(next).filter(([year, books]) => prev[year] !== books)
      if (changed.length) {
        const { error } = await supabase.from("reading_goals").upsert(changed.map(([year, books]) => ({ year: Number(year), books })))
        if (error) throw error
      }
      const removed = Object.keys(prev).filter((year) => !(year in next)).map(Number)
      if (removed.length) {
        const { error } = await supabase.from("reading_goals").delete().in("year", removed)
        if (error) throw error
      }
    }, reloadGoals)
  }
  return [goals, setGoals] as const
}

/* ───────── Reservas ───────── */

type ReservationRow = { id: string; book_id: string; user_id: string; reserved_at: string }
const reservationsStore = createStore<Reservation[]>([])

export async function reloadReservations() {
  if (getAuth().status !== "signedIn") return reservationsStore.set([])
  // La base de datos ya filtra: Angela solo recibe las suyas; la familia, todas (para marcar «Reservado»).
  const { data, error } = await supabase.from("reservations").select("id, book_id, user_id, reserved_at").order("reserved_at")
  if (error) return
  reservationsStore.set((data as ReservationRow[]).map((r) => ({ id: r.id, bookId: r.book_id, userId: r.user_id, reservedAt: r.reserved_at })))
}

export const useReservationsList = () => useSyncExternalStore(reservationsStore.subscribe, reservationsStore.get)

export type ReserveResult = "reserved" | "unavailable" | "error"

/** Reserva un libro a nombre de quien ha entrado. Si ya lo tiene otra persona, la base de datos lo impide. */
export async function reserveBook(bookId: string): Promise<ReserveResult> {
  const { error } = await supabase.from("reservations").insert({ book_id: bookId })
  await reloadReservations()
  if (!error) return "reserved"
  // 23505: ya reservado. 42501: el libro ya está en la estantería de Angela.
  return error.code === "23505" || error.code === "42501" ? "unavailable" : "error"
}

export async function cancelReservation(bookId: string) {
  const auth = getAuth()
  if (auth.status !== "signedIn") return false
  const { error } = await supabase.from("reservations").delete().eq("book_id", bookId).eq("user_id", auth.session.userId)
  await reloadReservations()
  return !error
}

/* ───────── Perfil y avisos ───────── */

type ProfileState = Profile & { prefs: NotificationPrefs }
const DEFAULT_PREFS: NotificationPrefs = { newBooks: true, reminders: true, releases: true, readingGoal: true }
const profileStore = createStore<ProfileState>({ name: "", email: "", photo: null, prefs: DEFAULT_PREFS })

async function reloadProfile() {
  const auth = getAuth()
  if (auth.status !== "signedIn") return profileStore.set({ name: "", email: "", photo: null, prefs: DEFAULT_PREFS })
  const { data } = await supabase.from("profiles").select("name, email, photo_url, notification_prefs").eq("id", auth.session.userId).maybeSingle()
  if (!data) return
  profileStore.set({
    name: data.name,
    email: data.email,
    photo: data.photo_url,
    prefs: { ...DEFAULT_PREFS, ...(data.notification_prefs as Partial<NotificationPrefs> | null) },
  })
}

async function saveProfile(changes: Record<string, unknown>) {
  const auth = getAuth()
  if (auth.status !== "signedIn") return
  const { error } = await supabase.from("profiles").update(changes as never).eq("id", auth.session.userId)
  if (error) throw error
}

/** Perfil de quien ha entrado: nombre y foto se guardan en Supabase; el correo es el de la cuenta. */
export function useProfile() {
  const state = useSyncExternalStore(profileStore.subscribe, profileStore.get)
  const profile: Profile = { name: state.name, email: state.email, photo: state.photo }
  function setProfile(next: Profile): boolean {
    profileStore.set({ ...profileStore.get(), name: next.name, photo: next.photo })
    enqueue(async () => {
      const auth = getAuth()
      if (auth.status !== "signedIn") return
      const photo = await uploadImage("avatars", auth.session.userId, next.photo)
      await saveProfile({ name: next.name, photo_url: photo })
      profileStore.set({ ...profileStore.get(), photo })
    }, reloadProfile)
    return true
  }
  return [profile, setProfile] as const
}

export function useNotificationPrefs() {
  const state = useSyncExternalStore(profileStore.subscribe, profileStore.get)
  function setPrefs(next: NotificationPrefs): boolean {
    profileStore.set({ ...profileStore.get(), prefs: next })
    enqueue(() => saveProfile({ notification_prefs: next }), reloadProfile)
    return true
  }
  return [state.prefs, setPrefs] as const
}

/* ───────── Carga al entrar ───────── */

const reloadAll = () => {
  void releasesTable.reload()
  void specialDatesTable.reload()
  void reloadGoals()
  void reloadReservations()
  void reloadProfile()
}

let lastUser: string | null = null
subscribeAuth(() => {
  const auth = getAuth()
  const user = auth.status === "signedIn" ? auth.session.userId : null
  if (user === lastUser) return
  lastUser = user
  reloadAll()
})
if (typeof window !== "undefined") {
  window.addEventListener("focus", () => {
    if (lastUser) {
      void reloadReservations()
      void releasesTable.reload()
    }
  })
}
