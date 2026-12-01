import { useSyncExternalStore } from "react"
import { registerSW } from "virtual:pwa-register"

/*
 * La app instalable (PWA): instalarla en el móvil/ordenador y avisar cuando hay una versión nueva.
 * Se importa al arrancar (main.tsx) para no perder el aviso de instalación, que el navegador manda una sola vez.
 */

/** Evento que Chrome/Edge/Android mandan cuando la app se puede instalar (no está en los tipos de TypeScript). */
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }

type PwaState = {
  /** Aviso de instalación guardado: si existe, «Instalar app» instala con un toque. */
  installEvent: InstallPromptEvent | null
  /** Ya se está usando como app instalada. */
  installed: boolean
  /** Hay una versión nueva esperando. */
  updateReady: boolean
}

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

let state: PwaState = { installEvent: null, installed: isStandalone(), updateReady: false }
const listeners = new Set<() => void>()
function setState(next: Partial<PwaState>) {
  state = { ...state, ...next }
  listeners.forEach((l) => l())
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault() // sin la barra automática del navegador: se instala desde el menú
  setState({ installEvent: e as InstallPromptEvent })
})
window.addEventListener("appinstalled", () => setState({ installEvent: null, installed: true }))

/** iPhone y iPad: Apple no deja instalar con un botón; hay que explicar «Compartir › Añadir a pantalla de inicio». */
export const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)

/**
 * Samsung Internet instala las webs con un APK propio hecho para un Android antiguo, y Play Protect lo bloquea
 * («Aplicación no segura bloqueada»). Ahí no se instala: se ofrece abrir la app en Chrome, que lo hace bien.
 */
export const isSamsungInternet = /SamsungBrowser/i.test(navigator.userAgent)

/** Enlace que abre esta misma página en Chrome (Android). */
export const openInChromeUrl = () => `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`

export const usePwa = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )

/** Abre el diálogo de instalación del navegador. */
export async function installApp() {
  const event = state.installEvent
  if (!event) return
  await event.prompt()
  const { outcome } = await event.userChoice
  // El aviso solo sirve una vez.
  setState({ installEvent: null, installed: outcome === "accepted" || state.installed })
}

/* ───────── Versiones nuevas ───────── */

const CHECK_EVERY = 60 * 60 * 1000 // una vez por hora, por si la app se queda abierta mucho tiempo

const updateSW = registerSW({
  onNeedRefresh: () => setState({ updateReady: true }),
  onRegisteredSW(_url, registration) {
    if (registration) setInterval(() => void registration.update(), CHECK_EVERY)
  },
})

/** Carga la versión nueva (recarga la página). */
export const applyUpdate = () => updateSW(true)
