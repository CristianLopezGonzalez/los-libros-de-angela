import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { newBookId, READING_STATUS, updateReading, useBooks, useReleases, type Book, type Reading, type ReadingStatus, type Release } from "@/lib/data"

const NO_SPACE = "No se ha podido guardar: no queda espacio en este navegador."

/** Lo que se pide al meter un libro en la estantería. */
export type ShelfEntry = { pages: number; status: ReadingStatus; currentPage: number }
/** Libro añadido directamente a la estantería (no pasó por deseos). */
export type DirectBook = { title: string; author: string; photo: string | null } & ShelfEntry

const startReading = (entry: ShelfEntry): Reading =>
  updateReading({ status: "pendiente", pages: entry.pages, currentPage: 0, startedAt: null, finishedAt: null }, { status: entry.status, currentPage: entry.currentPage })

/**
 * Estantería de Angela: los libros que ya tiene, con su seguimiento de lectura.
 * Marcar «Ya lo tengo» saca el libro de deseos (o del calendario) y lo coloca aquí.
 */
export function useShelf() {
  const [books, setBooks] = useBooks()
  const [, setReleases] = useReleases()
  const navigate = useNavigate()

  const shelf = books.filter((b) => b.ownedAt).sort((a, b) => (b.ownedAt ?? "").localeCompare(a.ownedAt ?? ""))

  const done = (title: string, fromWishes: boolean) =>
    toast.success("En tu estantería", {
      description: fromWishes ? `«${title}» ya no aparece en la lista de deseos.` : `«${title}» está en tu estantería.`,
      action: { label: "Ver", onClick: () => navigate("/estanteria") },
    })

  /** Un deseo pasa a la estantería. */
  function markBook(book: Book, entry: ShelfEntry) {
    const now = new Date().toISOString()
    if (!setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, ownedAt: now, reading: startReading(entry) } : b)))) return toast.error(NO_SPACE)
    done(book.title, true)
  }

  /** Una salida del calendario pasa a la estantería (libro sin colección) y sale del calendario. */
  function markRelease(release: Release, entry: ShelfEntry) {
    const book: Book = {
      id: newBookId(release.title, books),
      collectionId: "",
      title: release.title,
      author: release.author,
      photos: release.photo ? [release.photo] : [],
      links: release.link ? [release.link] : [],
      note: null,
      ownedAt: new Date().toISOString(),
      reading: startReading(entry),
    }
    if (!setBooks((prev) => [...prev, book])) return toast.error(NO_SPACE)
    setReleases((prev) => prev.filter((r) => r.id !== release.id))
    done(release.title, false)
  }

  /** Añadir un libro directamente a la estantería. */
  function addDirect(input: DirectBook) {
    const book: Book = {
      id: newBookId(input.title, books),
      collectionId: "",
      title: input.title,
      author: input.author,
      photos: input.photo ? [input.photo] : [],
      links: [],
      note: null,
      ownedAt: new Date().toISOString(),
      reading: startReading(input),
    }
    if (!setBooks((prev) => [...prev, book])) {
      toast.error(NO_SPACE)
      return false
    }
    toast.success("Añadido a tu estantería", { description: `«${book.title}»` })
    return true
  }

  /**
   * Cambia el estado, las páginas o la página por la que va, y avisa con «Deshacer».
   * Los avisos de un mismo libro se sustituyen (no se amontonan al pulsar +10 varias veces).
   */
  function setReading(book: Book, change: Partial<Reading>) {
    const original = book.reading ?? null
    const before = original ?? { status: "pendiente" as const, pages: null, currentPage: 0, startedAt: null, finishedAt: null }
    const next = updateReading(before, change)
    setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, reading: next } : b)))

    const finished = before.status !== "leido" && next.status === "leido"
    const message = finished
      ? `¡Terminado! «${book.title}» pasa a leídos.`
      : next.status !== before.status
        ? `«${book.title}»: ${READING_STATUS[next.status]}`
        : next.currentPage !== before.currentPage && next.pages
          ? `Página ${next.currentPage} de ${next.pages}`
          : next.pages !== before.pages
            ? `${next.pages} páginas`
            : null
    if (!message) return
    toast(message, {
      id: `lectura-${book.id}`,
      action: {
        label: "Deshacer",
        onClick: () => setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, reading: original } : b))),
      },
    })
  }

  /** Deshacer: vuelve a la lista de deseos (solo si tiene colección). */
  function giveBack(book: Book) {
    setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, ownedAt: null, reading: null } : b)))
    toast.success("Ha vuelto a deseos", { description: `«${book.title}» vuelve a estar en su sección.` })
  }

  /** Quitar de la estantería del todo (los que no tienen colección a la que volver). */
  function remove(book: Book) {
    setBooks((prev) => prev.filter((b) => b.id !== book.id))
    toast.success("Quitado de la estantería")
  }

  return { shelf, markBook, markRelease, addDirect, setReading, giveBack, remove }
}
