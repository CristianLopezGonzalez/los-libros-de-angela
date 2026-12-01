import { releasesTable, specialDatesTable } from "@/lib/remote-lists"

/*
 * Modelo de datos de la app (tipos) y acceso a sus almacenes en Supabase.
 * Libros y colecciones: src/lib/remote-store.ts. El resto: src/lib/remote-lists.ts.
 * La lógica de lectura (estados, progreso) está en src/lib/reading.ts.
 */

export type Profile = { name: string; email: string; photo: string | null }
export type Book = {
  id: string
  collectionId: string
  title: string
  author: string
  /**
   * Hasta 3 fotos (MAX_PHOTOS); la primera es la portada. Cada una es el nombre de un archivo
   * decorativa de Supabase (sin extensión) o la URL de una foto subida por Angela.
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

export const MAX_PHOTOS = 3

/** Enlace a la página de un libro (dentro de su colección, para que el menú la marque). */
export const bookUrl = (book: Pick<Book, "id" | "collectionId">, collections: Pick<Collection, "id" | "slug">[]) => {
  const slug = collections.find((c) => c.id === book.collectionId)?.slug
  return slug ? `/coleccion/${slug}/${book.id}` : undefined
}

/** Libros y colecciones viven en Supabase (src/lib/remote-store.ts). */
export { useBooks, useCollections, useCatalogLoaded } from "@/lib/remote-store"
export type Reservation = { id: string; bookId: string; userId: string; reservedAt: string }
/** Familia: libros nuevos y recordatorios de lo reservado. Angela: salidas del calendario y su reto de lectura. */
export type NotificationPrefs = { newBooks: boolean; reminders: boolean; releases?: boolean; readingGoal?: boolean }
export type SpecialDate = { id: string; label: string; date: string } // date: "MM-DD" (se repite cada año)
export type Collection = { id: string; slug: string; label: string; icon: string }
/** Un libro que está por salir (Calendario de salidas). */
export type Release = {
  id: string
  title: string
  author: string
  /** Fecha de salida, "AAAA-MM-DD". */
  date: string
  /** Portada (URL de la foto subida) o null. */
  photo: string | null
  /** Enlace a la tienda (reserva o preventa) o null. */
  link: string | null
}
/** Quién está mirando la app: sale del perfil de quien ha entrado (`is_angela`). */
export type Viewer = "familia" | "angela"


/** Reservas, calendario, fechas especiales, retos y perfil viven en Supabase (src/lib/remote-lists.ts). */
export { useProfile, useNotificationPrefs, useReadingGoals } from "@/lib/remote-lists"
export const useReleases = () => releasesTable.use()
export const useSpecialDates = () => specialDatesTable.use()
