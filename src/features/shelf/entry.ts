import type { ReadingStatus } from "@/lib/data"

export type EntryValues = { pages: string; status: ReadingStatus; currentPage: string }
export const EMPTY_ENTRY: EntryValues = { pages: "", status: "pendiente", currentPage: "" }

/** Comprueba páginas (obligatorias) y página actual. Devuelve los errores por campo. */
export function checkEntry(v: EntryValues) {
  const pages = Number(v.pages)
  const current = v.currentPage.trim() === "" ? 0 : Number(v.currentPage)
  const errors: { pages?: string; currentPage?: string } = {}
  if (!v.pages.trim() || !Number.isInteger(pages) || pages < 1 || pages > 10000) errors.pages = "Escribe cuántas páginas tiene (un número)."
  else if (v.status === "leyendo" && (!Number.isInteger(current) || current < 0 || current > pages)) errors.currentPage = `Entre 0 y ${pages}.`
  return { errors, pages, current }
}

