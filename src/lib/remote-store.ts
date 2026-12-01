import { useSyncExternalStore } from "react"
import { toast } from "sonner"

import { getAuth, subscribeAuth } from "@/lib/auth"
import type { Book, Collection, Reading, ReadingNote } from "@/lib/data"
import { supabase } from "@/lib/supabase"

/*
 * Libros y colecciones guardados en Supabase.
 *
 * Las pantallas siguen usando `useBooks()` y `useCollections()` igual que antes ([lista, setLista]).
 * Cada cambio se ve al momento (optimista) y aquí se compara con lo anterior para mandar a Supabase
 * solo lo que ha cambiado: libros nuevos, editados o borrados, su lectura y sus notas.
 * Si algo falla, se avisa y se vuelve a cargar lo que hay en el servidor.
 */

type Catalog = { books: Book[]; collections: Collection[]; loaded: boolean }

let catalog: Catalog = { books: [], collections: [], loaded: false }
const listeners = new Set<() => void>()
function set(next: Partial<Catalog>) {
  catalog = { ...catalog, ...next }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const useCatalog = () => useSyncExternalStore(subscribe, () => catalog)

/* ───────── Conversión fila ↔ objeto de la app ───────── */

type BookRow = { id: string; collection_id: string | null; title: string; author: string; photos: string[]; links: string[]; note: string | null; priority: boolean; owned_at: string | null }
type ReadingRow = {
  book_id: string
  status: string
  pages: number | null
  current_page: number
  started_at: string | null
  finished_at: string | null
  rating: number | null
  review: string | null
  position: number | null
}
type NoteRow = { id: string; book_id: string; kind: string; text: string; page: number | null; created_at: string }

const toBookRow = (b: Book): BookRow => ({
  id: b.id,
  collection_id: b.collectionId || null,
  title: b.title,
  author: b.author,
  photos: b.photos,
  links: b.links,
  note: b.note ?? null,
  priority: !!b.priority,
  owned_at: b.ownedAt ?? null,
})

const toReadingRow = (bookId: string, r: Reading): ReadingRow => ({
  book_id: bookId,
  status: r.status,
  pages: r.pages,
  current_page: r.currentPage,
  started_at: r.startedAt,
  finished_at: r.finishedAt,
  rating: r.rating ?? null,
  review: r.review ?? null,
  position: r.position ?? null,
})

const toNoteRow = (bookId: string, n: ReadingNote): NoteRow => ({ id: n.id, book_id: bookId, kind: n.kind, text: n.text, page: n.page, created_at: n.createdAt })

/* ───────── Carga ───────── */

let loading: Promise<void> | null = null

export function reloadCatalog() {
  loading ??= (async () => {
    try {
      const auth = getAuth()
      const isAngela = auth.status === "signedIn" && auth.session.viewer === "angela"
      const [cols, books, readings, notes] = await Promise.all([
        supabase.from("collections").select("id, slug, label, icon").order("position").order("created_at"),
        supabase.from("books").select("id, collection_id, title, author, photos, links, note, priority, owned_at").order("created_at"),
        isAngela ? supabase.from("readings").select("*") : Promise.resolve({ data: [] as ReadingRow[], error: null }),
        isAngela ? supabase.from("reading_notes").select("*").order("created_at", { ascending: false }) : Promise.resolve({ data: [] as NoteRow[], error: null }),
      ])
      const error = cols.error ?? books.error ?? readings.error ?? notes.error
      if (error) throw error

      const notesByBook = new Map<string, ReadingNote[]>()
      for (const n of (notes.data ?? []) as NoteRow[]) {
        const list = notesByBook.get(n.book_id) ?? []
        list.push({ id: n.id, kind: n.kind === "nota" ? "nota" : "cita", text: n.text, page: n.page, createdAt: n.created_at })
        notesByBook.set(n.book_id, list)
      }
      const readingByBook = new Map(((readings.data ?? []) as ReadingRow[]).map((r) => [r.book_id, r]))

      set({
        loaded: true,
        collections: (cols.data ?? []).map((c) => ({ id: c.id, slug: c.slug, label: c.label, icon: c.icon })),
        books: (books.data ?? []).map((row) => {
          const r = readingByBook.get(row.id)
          const reading: Reading | null = r
            ? {
                status: r.status as Reading["status"],
                pages: r.pages,
                currentPage: r.current_page,
                startedAt: r.started_at,
                finishedAt: r.finished_at,
                rating: r.rating,
                review: r.review,
                position: r.position,
                notes: notesByBook.get(row.id) ?? [],
              }
            : null
          return {
            id: row.id,
            collectionId: row.collection_id ?? "",
            title: row.title,
            author: row.author,
            photos: row.photos,
            links: row.links,
            note: row.note,
            priority: row.priority,
            ownedAt: row.owned_at,
            reading,
          }
        }),
      })
    } catch {
      toast.error("No se han podido cargar los libros", { description: "Revisa la conexión y recarga la página." })
      set({ loaded: true })
    } finally {
      loading = null
    }
  })()
  return loading
}

// Al entrar se carga todo; al salir se olvida (otra persona puede entrar en el mismo navegador).
let lastUser: string | null = null
subscribeAuth(() => {
  const auth = getAuth()
  const user = auth.status === "signedIn" ? auth.session.userId : null
  if (user === lastUser) return
  lastUser = user
  if (user) void reloadCatalog()
  else set({ books: [], collections: [], loaded: false })
})
// Al volver a la pestaña, se refresca por si otra persona ha cambiado algo.
if (typeof window !== "undefined") {
  window.addEventListener("focus", () => {
    if (lastUser && catalog.loaded) void reloadCatalog()
  })
}

/* ───────── Fotos ───────── */

/** Sube las fotos nuevas (data URL) a Storage y devuelve las URL públicas, en el mismo orden. */
async function uploadPhotos(bookId: string, photos: string[]) {
  return Promise.all(
    photos.map(async (src) => {
      if (!src.startsWith("data:")) return src
      const blob = await (await fetch(src)).blob()
      const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg"
      const path = `${bookId}/${crypto.randomUUID()}.${ext}`
      const { error } = await supabase.storage.from("book-photos").upload(path, blob, { contentType: blob.type, upsert: false })
      if (error) throw error
      return supabase.storage.from("book-photos").getPublicUrl(path).data.publicUrl
    }),
  )
}

/* ───────── Guardar cambios de libros ───────── */

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const readingPart = (r: Reading | null | undefined) => (r ? { ...r, notes: undefined } : null)

async function syncBook(prev: Book | undefined, next: Book | undefined) {
  if (!next && prev) {
    const { error } = await supabase.from("books").delete().eq("id", prev.id)
    if (error) throw error
    return
  }
  if (!next) return

  // Fotos subidas en este cambio: primero a Storage, luego se guarda el libro con sus URL.
  let book = next
  if (next.photos.some((p) => p.startsWith("data:"))) {
    const photos = await uploadPhotos(next.id, next.photos)
    book = { ...next, photos }
    set({ books: catalog.books.map((b) => (b.id === next.id ? { ...b, photos } : b)) })
  }

  if (!prev) {
    const { error } = await supabase.from("books").insert(toBookRow(book))
    if (error) throw error
  } else if (!same(toBookRow(prev), toBookRow(book))) {
    const { id, ...changes } = toBookRow(book)
    const { error } = await supabase.from("books").update(changes).eq("id", id)
    if (error) throw error
  }

  // Lectura (solo Angela; la base de datos lo impide a los demás).
  const before = readingPart(prev?.reading)
  const after = readingPart(book.reading)
  if (!same(before, after)) {
    const { error } = after
      ? await supabase.from("readings").upsert(toReadingRow(book.id, book.reading!))
      : await supabase.from("readings").delete().eq("book_id", book.id)
    if (error) throw error
  }

  // Notas y citas: añadidas, cambiadas y borradas.
  const oldNotes = new Map((prev?.reading?.notes ?? []).map((n) => [n.id, n]))
  const newNotes = book.reading?.notes ?? []
  const upserts = newNotes.filter((n) => !same(oldNotes.get(n.id), n)).map((n) => toNoteRow(book.id, n))
  const removed = [...oldNotes.keys()].filter((id) => !newNotes.some((n) => n.id === id))
  if (upserts.length) {
    const { error } = await supabase.from("reading_notes").upsert(upserts)
    if (error) throw error
  }
  if (removed.length) {
    const { error } = await supabase.from("reading_notes").delete().in("id", removed)
    if (error) throw error
  }
}

function explainSaveError(error: unknown) {
  const message = (error as { message?: string })?.message ?? ""
  if (message.includes("book_reserved")) return "No se puede borrar porque alguien ya lo ha reservado."
  if (message.includes("row-level security") || message.includes("permission")) return "No tienes permiso para hacer este cambio."
  return "No se ha podido guardar el cambio. Revisa la conexión y vuelve a probar."
}

/** Cola: los cambios se mandan en orden, uno detrás de otro. */
let queue: Promise<unknown> = Promise.resolve()
function enqueue(task: () => Promise<void>) {
  queue = queue.then(task).catch((error) => {
    toast.error(explainSaveError(error))
    return reloadCatalog()
  })
}

function setBooks(update: Book[] | ((prev: Book[]) => Book[])): boolean {
  const prev = catalog.books
  const next = typeof update === "function" ? update(prev) : update
  if (next === prev) return true
  set({ books: next })
  const before = new Map(prev.map((b) => [b.id, b]))
  const after = new Map(next.map((b) => [b.id, b]))
  const ids = new Set([...before.keys(), ...after.keys()])
  for (const id of ids) {
    const a = before.get(id)
    const b = after.get(id)
    if (a !== b) enqueue(() => syncBook(a, b))
  }
  return true
}

/**
 * Borrar un libro esperando a la base de datos (no optimista): si otra persona lo ha reservado,
 * la base de datos lo impide y Angela lo sabe antes de salir de la página.
 */
export async function deleteBook(id: string): Promise<"deleted" | "reserved" | "error"> {
  await queue
  const { error } = await supabase.from("books").delete().eq("id", id)
  if (error) return error.message.includes("book_reserved") ? "reserved" : "error"
  set({ books: catalog.books.filter((b) => b.id !== id) })
  return "deleted"
}

/* ───────── Guardar cambios de colecciones ───────── */

function setCollections(update: Collection[] | ((prev: Collection[]) => Collection[])): boolean {
  const prev = catalog.collections
  const next = typeof update === "function" ? update(prev) : update
  if (next === prev) return true
  set({ collections: next })
  enqueue(async () => {
    const removed = prev.filter((c) => !next.some((n) => n.id === c.id)).map((c) => c.id)
    if (removed.length) {
      const { error } = await supabase.from("collections").delete().in("id", removed)
      if (error) throw error
    }
    // Las nuevas, las cambiadas y las que se han movido de sitio (la posición es su orden en la lista).
    const rows = next
      .map((c, i) => ({ id: c.id, slug: c.slug, label: c.label, icon: c.icon, position: i + 1 }))
      .filter((row, i) => {
        const old = prev.findIndex((c) => c.id === row.id)
        return old === -1 || old !== i || !same(prev[old], next[i])
      })
    if (rows.length) {
      const { error } = await supabase.from("collections").upsert(rows)
      if (error) throw error
    }
    // Borrar una colección deja sus libros sin sección: se recarga para verlo igual que el servidor.
    if (removed.length) await reloadCatalog()
  })
  return true
}

/* ───────── Hooks públicos ───────── */

export function useBooks() {
  return [useCatalog().books, setBooks] as const
}

export function useCollections() {
  return [useCatalog().collections, setCollections] as const
}

/** `false` mientras se cargan por primera vez los libros y las colecciones. */
export const useCatalogLoaded = () => useCatalog().loaded
