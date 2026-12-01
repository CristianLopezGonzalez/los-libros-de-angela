
/** «3 de diciembre de 2026» */
export const longDate = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" })
/** «3 de diciembre» */
export const dayMonth = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long" })

export const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]

/** Medianoche de hoy. Se llama fuera del render (inicializador de useState) para mantener el render puro. */

export function startOfToday() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

/** Fecha "AAAA-MM-DD" como día local (sin desfases de zona horaria). */
export function parseDay(iso: string) {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, m - 1, d)
}

/** Días entre hoy y una fecha "AAAA-MM-DD" (negativo si ya pasó). */
export function daysFrom(today: Date, iso: string) {
  return Math.round((parseDay(iso).getTime() - today.getTime()) / 864e5)
}

/** Días que faltan hasta la próxima vez que llegue la fecha "MM-DD" (0 si es hoy). */

export function daysUntil(mmdd: string, today: Date) {
  const [m, d] = mmdd.split("-").map(Number)
  let next = new Date(today.getFullYear(), m - 1, d)
  if (next < today) next = new Date(today.getFullYear() + 1, m - 1, d)
  return Math.round((next.getTime() - today.getTime()) / 864e5)
}
