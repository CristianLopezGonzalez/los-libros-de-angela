import { clearKeys, newId, useLocalStore } from "@/lib/local-store"
import { releasesTable, specialDatesTable } from "@/lib/remote-lists"

/*
 * Datos de prueba (modo sin Supabase). Cada tipo corresponde a una futura tabla:
 * profiles, books, reservations, notification_prefs, invitations/profiles (admin),
 * special_dates y collections.
 */

export type Profile = { name: string; email: string; photo: string | null }
export type Book = {
  id: string
  collectionId: string
  title: string
  author: string
  /**
   * Hasta 3 fotos (MAX_PHOTOS); la primera es la portada. Cada una es el nombre de un archivo
   * decorativa de Supabase (sin extensión) o una imagen subida por Angela (data URL).
   */
  photos: string[]
  /** Enlaces a la tienda donde comprar esa edición (Amazon, Casa del Libro…). */
  links: string[]
  /** Descripción de Angela sobre esa edición. */
  note?: string | null
  /** Angela lo ha marcado como «Me hace mucha ilusión»: sale primero y con un corazón para que la familia lo vea. */
  priority?: boolean
  /**
   * Cuándo marcó Angela «Ya lo tengo» (ISO). Si tiene valor, el libro está en la Estantería
   * y ya no aparece en la lista de regalos. Los que vienen del calendario no tienen colección ("").
   */
  ownedAt?: string | null
  /** Seguimiento de lectura (solo libros de la estantería). */
  reading?: Reading | null
}

/** Estados de lectura de un libro de la estantería. */
export type ReadingStatus = "pendiente" | "leyendo" | "leido" | "abandonado"
export type Reading = {
  status: ReadingStatus
  /** Páginas del libro (se piden al pasarlo a la estantería; null en libros antiguos). */
  pages: number | null
  /** Página por la que va. */
  currentPage: number
  startedAt: string | null
  finishedAt: string | null
  /** Valoración de 1 a 5 estrellas (al terminarlo o dejarlo). */
  rating?: number | null
  /** Reseña breve de Angela. */
  review?: string | null
  /** Notas y citas que apunta mientras lee. */
  notes?: ReadingNote[]
  /** Orden elegido en «Leyendo ahora» (menor = más arriba). */
  position?: number | null
}

/** Una nota personal o una cita del libro, con la página opcional. */
export type ReadingNote = { id: string; kind: "nota" | "cita"; text: string; page: number | null; createdAt: string }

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

export const MAX_PHOTOS = 3

/** Enlace a la página de un libro (dentro de su colección, para que el menú la marque). */
export const bookUrl = (book: Pick<Book, "id" | "collectionId">, collections: Pick<Collection, "id" | "slug">[]) => {
  const slug = collections.find((c) => c.id === book.collectionId)?.slug
  return slug ? `/coleccion/${slug}/${book.id}` : undefined
}

/** Id de un libro nuevo: un UUID, como en la base de datos (los argumentos se mantienen por compatibilidad). */
export function newBookId(_title?: string, _books?: Pick<Book, "id">[]) {
  return newId()
}

/** Libros y colecciones viven en Supabase (src/lib/remote-store.ts). */
export { useBooks, useCollections, useCatalogLoaded } from "@/lib/remote-store"
export type Reservation = { id: string; bookId: string; userId: string; reservedAt: string }
/** Familia: libros nuevos y recordatorios de lo reservado. Angela: salidas del calendario y su reto de lectura. */
export type NotificationPrefs = { newBooks: boolean; reminders: boolean; releases?: boolean; readingGoal?: boolean }
export type Role = "admin" | "familia"
export type AppUser = { id: string; name: string; email: string; role: Role; status: "activo" | "invitado" }
export type SpecialDate = { id: string; label: string; date: string } // date: "MM-DD" (se repite cada año)
export type Collection = { id: string; slug: string; label: string; icon: string }
/** Un libro que está por salir (Calendario de salidas). */
export type Release = {
  id: string
  title: string
  author: string
  /** Fecha de salida, "AAAA-MM-DD". */
  date: string
  /** Portada (imagen subida, data URL) o null. */
  photo: string | null
  /** Enlace a la tienda (reserva o preventa) o null. */
  link: string | null
}
/** Quién está mirando la app. Provisional: con cuentas saldrá del usuario que ha entrado. */
export type Viewer = "familia" | "angela"

const K = {
  profile: "libros-profile",
  books: "libros-books-v2", // v2: fotos y enlaces en lugar de una portada y una tienda
  reservations: "libros-reservations-v2",
  notifications: "libros-notifications",
  users: "libros-users",
  dates: "libros-special-dates",
  collections: "libros-collections",
  viewer: "libros-viewer",
  releases: "libros-releases",
}

const DEFAULT_VIEWER: Viewer = "familia"

export const useViewer = () => useLocalStore<Viewer>(K.viewer, DEFAULT_VIEWER)

/** Reservas, calendario, fechas especiales, retos y perfil viven en Supabase (src/lib/remote-lists.ts). */
export { useProfile, useNotificationPrefs, useReadingGoals } from "@/lib/remote-lists"
export const useReleases = () => releasesTable.use()
export const useSpecialDates = () => specialDatesTable.use()


/** Tras eliminar la cuenta (en Supabase): olvida lo que quedaba de ella en este navegador. */
export function clearAccountData() {
  clearKeys([K.profile, K.notifications, K.reservations, K.viewer])
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
