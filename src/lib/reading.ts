import type { Reading, ReadingStatus } from "@/lib/data"

/** Porcentaje leído (0–100), o null si no sabemos las páginas. */
export function percentOf(r: Reading) {
  if (!r.pages) return null
  return Math.round((Math.min(r.currentPage, r.pages) / r.pages) * 100)
}

/** «Página 230 de 450 · 51 %» */
export function progressText(r: Reading) {
  const pct = percentOf(r)
  if (pct === null) return "Sin páginas"
  return `Página ${r.currentPage} de ${r.pages} · ${pct} %`
}

/** Color de relleno de cada estado (barras de estadísticas), el mismo que su marca. */
export const STATUS_FILL: Record<ReadingStatus, string> = {
  leyendo: "bg-primary",
  pendiente: "bg-foreground/35",
  leido: "bg-emerald-600",
  abandonado: "bg-zinc-500",
}
