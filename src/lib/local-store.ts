import { useCallback, useSyncExternalStore } from "react"

/**
 * Almacén de prueba en localStorage, compartido entre componentes y pestañas.
 * Provisional: cada clave se sustituirá por su tabla de Supabase sin tocar las pantallas.
 */
const EVENT = "libros-store"
const cache = new Map<string, { raw: string | null; value: unknown }>()

export function readStore<T>(key: string, fallback: T): T {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(key)
  } catch {
    /* sin almacenamiento disponible */
  }
  const hit = cache.get(key)
  if (hit && hit.raw === raw) return hit.value as T
  let value: T = fallback
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T
    } catch {
      value = fallback
    }
  }
  cache.set(key, { raw, value })
  return value
}

/** Guarda una clave. Devuelve `false` si el navegador no ha podido guardarla (sin espacio, por ejemplo). */
export function writeKey<T>(key: string, value: T): boolean {
  let ok = true
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    ok = false // sin almacenamiento o sin espacio: el cambio no se guarda
  }
  window.dispatchEvent(new Event(EVENT))
  return ok
}

export function clearKeys(keys: string[]) {
  for (const k of keys) {
    try {
      localStorage.removeItem(k)
    } catch {
      /* nada */
    }
  }
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  window.addEventListener("storage", cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener("storage", cb)
  }
}

/**
 * Lee y escribe una clave del almacén. `fallback` debe ser una constante de módulo
 * (no un objeto creado en cada render) para que la lectura devuelva siempre el mismo valor.
 */
export function useLocalStore<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(subscribe, () => readStore(key, fallback))
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = readStore(key, fallback)
      return writeKey(key, typeof next === "function" ? (next as (p: T) => T)(prev) : next)
    },
    [key, fallback],
  )
  return [value, set] as const
}

/** Id único (UUID): sirve igual en el navegador y en la base de datos. */
export const newId = () => crypto.randomUUID()
