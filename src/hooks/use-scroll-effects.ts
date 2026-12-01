import { useReducedMotion } from "motion/react"
import { useSyncExternalStore } from "react"

/** Ratón (o trackpad) con hover: el scroll llega fluido y se puede animar con él. */
const QUERY = "(hover: hover) and (pointer: fine)"

function subscribe(cb: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener("change", cb)
  return () => mql.removeEventListener("change", cb)
}

/**
 * ¿Animamos al ritmo del scroll? Solo con ratón y sin «reducir movimiento».
 * En pantallas táctiles el scroll llega a trompicones (inercia, barra del navegador) y esas animaciones
 * van a saltos: ahí cada sección usa su versión en bucle con CSS, que va por la tarjeta gráfica.
 */
export function useScrollEffects() {
  const fine = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches)
  const reduce = useReducedMotion()
  return fine && !reduce
}
