/**
 * Entrega limpia (30-11-2026): borra una sola vez los datos de prueba que quedaron guardados en el navegador
 * (libros, reservas, estantería, calendario…). Se conservan las preferencias de apariencia y la sesión de Supabase.
 */
const VERSION_KEY = "libros-datos-version"
const VERSION = "limpio-1"
const TEST_DATA_KEYS = [
  "libros-books-v2",
  "libros-reservations-v2",
  "libros-releases",
  "libros-reading-goals",
  "libros-reading-order",
  "libros-collections",
  "libros-special-dates",
  "libros-users",
  "libros-profile",
  "libros-notifications",
  "libros-viewer",
  "libros-session",
]

export function cleanStart() {
  try {
    if (localStorage.getItem(VERSION_KEY) === VERSION) return
    TEST_DATA_KEYS.forEach((k) => localStorage.removeItem(k))
    // Borradores de notas y citas de la sesión.
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith("libros-nota-borrador:"))
      .forEach((k) => sessionStorage.removeItem(k))
    localStorage.setItem(VERSION_KEY, VERSION)
  } catch {
    // sin almacenamiento: no hay nada que limpiar
  }
}
