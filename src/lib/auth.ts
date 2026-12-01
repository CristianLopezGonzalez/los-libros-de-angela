import { useSyncExternalStore } from "react"
import type { User } from "@supabase/supabase-js"

import { writeKey } from "@/lib/local-store"
import type { Viewer } from "@/lib/data"
import { supabase } from "@/lib/supabase"

/*
 * Sesión real con Supabase Auth. Las pantallas usan solo `useAuth` y las funciones de abajo.
 * Solo se puede crear cuenta con invitación: lo comprueba la base de datos (trigger `handle_new_user`).
 */

export type Session = { userId: string; email: string; name: string; viewer: Viewer; role: "admin" | "familia" }
export type AuthState = { status: "loading" } | { status: "signedOut" } | { status: "signedIn"; session: Session }

const VIEWER_KEY = "libros-viewer"
export const MIN_PASSWORD = 8

/* ───────── Estado compartido ───────── */

let state: AuthState = { status: "loading" }
const listeners = new Set<() => void>()
function setState(next: AuthState) {
  state = next
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Estado de la sesión: cargando (al abrir la app), sin sesión o con sesión. */
export const useAuth = () => useSyncExternalStore(subscribe, () => state)
/** Lo mismo fuera de React (para otros almacenes que dependen de quién ha entrado). */
export const getAuth = () => state
export const subscribeAuth = subscribe

/** Lee el perfil (nombre, rol, si es Angela) del usuario que ha entrado. */
async function loadSession(user: User): Promise<Session | null> {
  const { data, error } = await supabase.from("profiles").select("name, role, is_angela").eq("id", user.id).maybeSingle()
  // Sin perfil (le han quitado el acceso): fuera.
  if (!error && !data) return null
  const session: Session = {
    userId: user.id,
    email: user.email ?? "",
    name: data?.name || user.email?.split("@")[0] || "",
    role: data?.role === "admin" ? "admin" : "familia",
    viewer: data?.is_angela ? "angela" : "familia",
  }
  // Mientras el resto de pantallas usa datos del navegador, quién ha entrado decide qué ve la app.
  writeKey(VIEWER_KEY, session.viewer)
  return session
}

let lastUserId: string | null = null
supabase.auth.onAuthStateChange((_event, authSession) => {
  const user = authSession?.user ?? null
  if (!user) {
    lastUserId = null
    setState({ status: "signedOut" })
    return
  }
  // Refrescos del token: mismo usuario, no hace falta volver a leer el perfil.
  if (user.id === lastUserId && state.status === "signedIn") return
  lastUserId = user.id
  // Fuera del callback: Supabase recomienda no esperar otras llamadas dentro de él.
  setTimeout(() => {
    loadSession(user).then((session) => {
      if (session) setState({ status: "signedIn", session })
      else void supabase.auth.signOut()
    })
  }, 0)
})

/* ───────── Acciones ───────── */

export type Result = { ok: true } | { ok: false; error: string }

const normalize = (email: string) => email.trim().toLowerCase()
export const looksLikeEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
const appUrl = (path: string) => `${window.location.origin}${path}`

/** Traduce los errores de Supabase a mensajes claros (sin revelar qué correos están invitados). */
function explain(message: string | undefined): string {
  const m = (message ?? "").toLowerCase()
  if (m.includes("invalid login credentials")) return "El correo o la contraseña no son correctos."
  if (m.includes("email not confirmed")) return "Aún no has confirmado tu correo. Abre el enlace del correo de confirmación que te enviamos."
  if (m.includes("not_invited") || m.includes("database error saving new user")) return "Este correo no tiene invitación. Pídele a Angela que te invite."
  if (m.includes("already registered") || m.includes("already been registered")) return "Ya hay una cuenta con este correo. Entra con tu contraseña o recupérala."
  if (m.includes("rate limit") || m.includes("too many")) return "Demasiados intentos seguidos. Espera un minuto y vuelve a probar."
  if (m.includes("password") && m.includes("at least")) return `La contraseña necesita al menos ${MIN_PASSWORD} caracteres.`
  if (m.includes("same") && m.includes("password")) return "La contraseña nueva tiene que ser distinta de la anterior."
  if (m.includes("failed to fetch") || m.includes("network")) return "No hay conexión. Revisa internet y vuelve a probar."
  return "Algo ha fallado. Vuelve a probar en un momento."
}

export async function signIn(email: string, password: string): Promise<Result> {
  setFlag(false)
  const { error } = await supabase.auth.signInWithPassword({ email: normalize(email), password })
  return error ? { ok: false, error: explain(error.message) } : { ok: true }
}

/** Crear la cuenta de una persona invitada. Si hay que confirmar el correo, `needsConfirmation` es true. */
export async function acceptInvitation(email: string, password: string): Promise<Result & { needsConfirmation?: boolean }> {
  setFlag(false)
  const { data, error } = await supabase.auth.signUp({
    email: normalize(email),
    password,
    options: { emailRedirectTo: appUrl("/") },
  })
  if (error) return { ok: false, error: explain(error.message) }
  // Supabase no da error si el correo ya existía (para no revelarlo): llega un usuario sin identidades.
  if (data.user && data.user.identities?.length === 0) return { ok: false, error: explain("already registered") }
  return { ok: true, needsConfirmation: !data.session }
}

/** Pide el correo para cambiar la contraseña. Responde igual exista o no la cuenta. */
export async function requestPasswordReset(email: string): Promise<Result> {
  const { error } = await supabase.auth.resetPasswordForEmail(normalize(email), { redirectTo: appUrl("/nueva-contrasena") })
  // Solo se avisa de los fallos que no revelan nada (conexión, demasiados intentos).
  if (error && /rate limit|too many|fetch|network/i.test(error.message)) return { ok: false, error: explain(error.message) }
  return { ok: true }
}

/** Guarda la contraseña nueva. Necesita la sesión que trae el enlace del correo (o estar dentro). */
export async function setNewPassword(password: string): Promise<Result> {
  const { data } = await supabase.auth.getSession()
  if (!data.session) return { ok: false, error: "El enlace ha caducado o ya se usó. Pide otro desde «¿La has olvidado?»." }
  const { error } = await supabase.auth.updateUser({ password })
  return error ? { ok: false, error: explain(error.message) } : { ok: true }
}

/** Cambiar la contraseña estando dentro (Configuración): comprueba antes la actual. */
export async function changePassword(email: string, current: string, next: string): Promise<Result> {
  const check = await supabase.auth.signInWithPassword({ email, password: current })
  if (check.error) return { ok: false, error: "La contraseña actual no es correcta." }
  const { error } = await supabase.auth.updateUser({ password: next })
  return error ? { ok: false, error: explain(error.message) } : { ok: true }
}

/* Marca de «ha cerrado sesión a propósito»: así, al volver a entrar, se empieza por el inicio y no por la última página. */
const SIGNED_OUT_FLAG = "libros-cerro-sesion"
function setFlag(on: boolean) {
  try {
    if (on) sessionStorage.setItem(SIGNED_OUT_FLAG, "1")
    else sessionStorage.removeItem(SIGNED_OUT_FLAG)
  } catch {
    // sin almacenamiento de sesión: solo se pierde el detalle de volver al inicio
  }
}
export function signedOutOnPurpose() {
  try {
    return sessionStorage.getItem(SIGNED_OUT_FLAG) === "1"
  } catch {
    return false
  }
}

/** Cierra la sesión en este dispositivo o, con `everywhere`, en todos. */
export async function signOut(everywhere = false) {
  setFlag(true)
  await supabase.auth.signOut({ scope: everywhere ? "global" : "local" })
}

/** Páginas que se pueden ver sin haber entrado (información legal y ayuda). */
export const PUBLIC_PATHS = ["/preguntas-frecuentes", "/condiciones-de-uso", "/privacidad", "/cookies"]
