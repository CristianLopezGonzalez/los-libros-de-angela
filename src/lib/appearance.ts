import { useCallback, useEffect, useSyncExternalStore } from "react"

/**
 * Apariencia de la app (color principal y tema), guardada en este navegador.
 * index.html aplica lo guardado antes del primer pintado para que no haya parpadeo;
 * si cambias las claves o los valores aquí, cámbialos también allí.
 */
export type Accent = "azul" | "azul-claro" | "rosa" | "verde" | "rojo"
export type Theme = "light" | "dark" | "system"
/** Color principal de la Estantería: el mismo que la app o uno propio. */
export type ShelfAccent = "igual" | Accent
/** Fondo de la Estantería: el normal de la app o papel cálido. */
export type ShelfPaper = "normal" | "calido"

export const ACCENTS: { id: Accent; label: string; swatch: string }[] = [
  { id: "azul", label: "Azul eléctrico", swatch: "oklch(0.52 0.25 264)" },
  { id: "azul-claro", label: "Azul claro", swatch: "oklch(0.6 0.15 237)" },
  { id: "rosa", label: "Rosa", swatch: "oklch(0.6 0.22 355)" },
  { id: "verde", label: "Verde", swatch: "oklch(0.55 0.14 155)" },
  { id: "rojo", label: "Rojo", swatch: "oklch(0.56 0.21 27)" },
]

const ACCENT_KEY = "libros-accent"
const THEME_KEY = "libros-theme"
const SHELF_ACCENT_KEY = "libros-shelf-accent"
const SHELF_PAPER_KEY = "libros-shelf-paper"
const EVENT = "libros-appearance"

function read<T extends string>(key: string, fallback: T, valid: readonly string[]): T {
  try {
    const v = localStorage.getItem(key)
    return v && valid.includes(v) ? (v as T) : fallback
  } catch {
    return fallback
  }
}

const getAccent = () => read<Accent>(ACCENT_KEY, "azul", ACCENTS.map((a) => a.id))
const getTheme = () => read<Theme>(THEME_KEY, "system", ["light", "dark", "system"])
const getShelfAccent = () => read<ShelfAccent>(SHELF_ACCENT_KEY, "igual", ["igual", ...ACCENTS.map((a) => a.id)])
const getShelfPaper = () => read<ShelfPaper>(SHELF_PAPER_KEY, "normal", ["normal", "calido"])
const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches

function apply() {
  const root = document.documentElement
  root.dataset.accent = getAccent()
  root.dataset.shelfAccent = getShelfAccent()
  root.dataset.shelfPaper = getShelfPaper()
  const theme = getTheme()
  root.classList.toggle("dark", theme === "dark" || (theme === "system" && systemDark()))
}

/** Cambia con un fundido (View Transitions) si el navegador lo soporta y no se pide reducir el movimiento. */
function withTransition(change: () => void) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
  if (doc.startViewTransition && !reduce) doc.startViewTransition(change)
  else change()
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* navegación privada sin almacenamiento: se aplica solo en esta visita */
  }
  withTransition(apply)
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(cb: () => void) {
  const mql = window.matchMedia("(prefers-color-scheme: dark)")
  const onSystem = () => {
    if (getTheme() === "system") apply()
    cb()
  }
  window.addEventListener(EVENT, cb)
  window.addEventListener("storage", cb)
  mql.addEventListener("change", onSystem)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener("storage", cb)
    mql.removeEventListener("change", onSystem)
  }
}

export function useAppearance() {
  const accent = useSyncExternalStore(subscribe, getAccent)
  const theme = useSyncExternalStore(subscribe, getTheme)
  const shelfAccent = useSyncExternalStore(subscribe, getShelfAccent)
  const shelfPaper = useSyncExternalStore(subscribe, getShelfPaper)
  // otra pestaña cambió la apariencia: aplícala aquí también
  useEffect(() => apply(), [accent, theme, shelfAccent, shelfPaper])
  const setAccent = useCallback((a: Accent) => save(ACCENT_KEY, a), [])
  const setTheme = useCallback((t: Theme) => save(THEME_KEY, t), [])
  const setShelfAccent = useCallback((a: ShelfAccent) => save(SHELF_ACCENT_KEY, a), [])
  const setShelfPaper = useCallback((p: ShelfPaper) => save(SHELF_PAPER_KEY, p), [])
  const reset = useCallback(() => {
    try {
      localStorage.removeItem(ACCENT_KEY)
      localStorage.removeItem(THEME_KEY)
      localStorage.removeItem(SHELF_ACCENT_KEY)
      localStorage.removeItem(SHELF_PAPER_KEY)
    } catch {
      /* nada */
    }
    withTransition(apply)
    window.dispatchEvent(new Event(EVENT))
  }, [])
  const isDefault = accent === "azul" && theme === "system" && shelfAccent === "igual" && shelfPaper === "normal"
  return { accent, theme, shelfAccent, shelfPaper, setAccent, setTheme, setShelfAccent, setShelfPaper, reset, isDefault }
}
