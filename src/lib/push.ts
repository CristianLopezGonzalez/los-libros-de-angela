import { useCallback, useEffect, useState } from "react"

import { isIOS, usePwa } from "@/lib/pwa"
import { supabase } from "@/lib/supabase"

/*
 * Avisos push en este dispositivo: un resumen el día 1 de cada mes (supabase/functions/resumen-mensual).
 * El dispositivo se guarda en `push_subscriptions`; cada persona solo ve y quita los suyos.
 */

export type PushStatus =
  | "cargando"
  /** El navegador no admite avisos (o es la versión de desarrollo, sin service worker). */
  | "no-disponible"
  /** iPhone/iPad: solo funcionan con la app instalada en la pantalla de inicio. */
  | "instalar-ios"
  /** La persona los ha bloqueado en el navegador. */
  | "bloqueados"
  | "activos"
  | "inactivos"

const VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined

const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && !!VAPID

/** El service worker de la app (solo existe en la versión publicada). */
const registration = async () => (supported() ? ((await navigator.serviceWorker.getRegistration()) ?? null) : null)

/** Clave pública VAPID (base64url) en el formato que pide el navegador. */
function keyBytes(base64url: string) {
  const b64 = (base64url + "=".repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/")
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
}

async function currentStatus(installed: boolean): Promise<PushStatus> {
  if (isIOS && !installed) return "instalar-ios"
  const reg = await registration()
  if (!reg) return "no-disponible"
  if (Notification.permission === "denied") return "bloqueados"
  return (await reg.pushManager.getSubscription()) ? "activos" : "inactivos"
}

/** Activa los avisos en este dispositivo (pide permiso al navegador). */
async function enablePush(): Promise<PushStatus> {
  const reg = await registration()
  if (!reg || !VAPID) return "no-disponible"
  if ((await Notification.requestPermission()) !== "granted") return Notification.permission === "denied" ? "bloqueados" : "inactivos"
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID) }))
  const json = sub.toJSON()
  const { error } = await supabase.from("push_subscriptions").insert({ endpoint: sub.endpoint, p256dh: json.keys?.p256dh ?? "", auth: json.keys?.auth ?? "" })
  // 23505: este dispositivo ya estaba guardado.
  if (error && error.code !== "23505") {
    await sub.unsubscribe()
    throw error
  }
  return "activos"
}

/** Quita los avisos de este dispositivo (también al cerrar sesión, para que no le lleguen a otra persona). */
export async function disablePush() {
  const sub = await (await registration())?.pushManager.getSubscription()
  if (!sub) return
  await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint)
  await sub.unsubscribe()
}

/** Manda ahora mismo el resumen de quien lo pide, para ver cómo llega. */
export async function sendTestPush() {
  const { data, error } = await supabase.functions.invoke<{ enviados: number }>("resumen-mensual", { body: { accion: "prueba" } })
  if (error) throw error
  return data?.enviados ?? 0
}

/** Estado de los avisos en este dispositivo y acciones para cambiarlo. */
export function usePush() {
  const { installed } = usePwa()
  const [status, setStatus] = useState<PushStatus>("cargando")

  useEffect(() => {
    let alive = true
    currentStatus(installed).then((s) => alive && setStatus(s))
    return () => {
      alive = false
    }
  }, [installed])

  const enable = useCallback(async () => setStatus(await enablePush()), [])
  const disable = useCallback(async () => {
    await disablePush()
    setStatus("inactivos")
  }, [])

  return { status, enable, disable }
}
