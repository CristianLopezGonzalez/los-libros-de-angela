import type { Book, Reading, ReadingStatus } from "@/lib/data"

export const READING_STATUS: Record<ReadingStatus, string> = {
  pendiente: "Pendiente",
  leyendo: "Leyendo",
  leido: "Leído",
  abandonado: "Abandonado",
}

/** Lectura de un libro de la estantería; los antiguos sin datos cuentan como «Pendiente». */
export const readingOf = (book: Pick<Book, "reading">): Reading =>
  book.reading ?? { status: "pendiente", pages: null, currentPage: 0, startedAt: null, finishedAt: null }

/** Aplica un cambio de lectura con sus consecuencias: fechas de empezar/terminar y página final. */
export function updateReading(prev: Reading, change: Partial<Reading>): Reading {
  const now = new Date().toISOString()
  let next: Reading = { ...prev, ...change }
  if (next.pages != null && next.currentPage > next.pages) next.currentPage = next.pages
  if (next.currentPage < 0) next.currentPage = 0
  // Llegar a la última página termina el libro.
  if (change.currentPage != null && next.pages && next.currentPage >= next.pages && next.status === "leyendo") next = { ...next, status: "leido" }
  if (next.status === "leyendo" && !next.startedAt) next.startedAt = now
  if (next.status === "leido") {
    next.finishedAt = prev.status === "leido" && prev.finishedAt ? prev.finishedAt : now
    if (next.pages) next.currentPage = next.pages
    if (!next.startedAt) next.startedAt = next.finishedAt
  } else next.finishedAt = null
  return next
}

/** Porcentaje leído (0–100), o null si no sabemos las páginas. */
export function percentOf(r: Reading) {
  if (!r.pages) return null
  return Math.round((Math.min(r.currentPage, r.pages) / r.pages) * 100)
}


/** Color de relleno de cada estado (barras de estadísticas), el mismo que su marca. */
export const STATUS_FILL: Record<ReadingStatus, string> = {
  leyendo: "bg-primary",
  pendiente: "bg-foreground/35",
  leido: "bg-emerald-600",
  abandonado: "bg-zinc-500",
}
