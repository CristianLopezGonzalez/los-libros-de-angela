import { useEffect } from "react"
import { useLocation } from "react-router-dom"

import { useReservationRules } from "@/lib/reservations"

/** Los dos modos de la app: la lista de deseos (con reservas) y la estantería de lecturas de Angela. */
export type AppMode = "deseos" | "estanteria"

/** Modo actual según la ruta. La estantería es solo de Angela: los demás siempre están en «Deseos». */
export function useAppMode(): AppMode {
  const { isAngela } = useReservationRules()
  const { pathname } = useLocation()
  return isAngela && (pathname === "/estanteria" || pathname.startsWith("/estanteria/")) ? "estanteria" : "deseos"
}

/** Marca el modo en <html> (data-mode) para que la piel de la Estantería cambie toda la página. */
export function useModeSkin(mode: AppMode) {
  useEffect(() => {
    const root = document.documentElement
    if (mode === "estanteria") root.dataset.mode = "estanteria"
    else delete root.dataset.mode
  }, [mode])
}
