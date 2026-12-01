import { useId, useState } from "react"
import { toast } from "sonner"

import type { Category } from "@/lib/categories"
import { MAX_PHOTOS, type Book } from "@/lib/data"
import { resizeBookPhoto } from "@/lib/image"
import { newId } from "@/lib/local-store"
import { normalizeUrl, parseUrl } from "@/lib/stores"

/** Lo que rellena el formulario. El id lo pone quien lo usa; el resto del libro se conserva al editar. */
export const NO_SPACE = "No queda espacio para guardar más fotos. Quita alguna foto o algún libro y vuelve a probar."

export type BookInput = Pick<Book, "collectionId" | "title" | "author" | "photos" | "links" | "note">

type Errors = { title?: string; author?: string; links?: Record<number, string> }
type LinkDraft = { key: string; url: string }
const draft = (url = ""): LinkDraft => ({ key: newId(), url })

/**
 * Estado del libro que se está creando o editando, con su validación por partes
 * (fotos, datos, enlaces) para poder usarlo en un solo formulario o paso a paso.
 */
export function useBookDraft(book: Book | null, collection: Category) {
  const uid = useId()
  const [photos, setPhotos] = useState<string[]>(book?.photos ?? [])
  const [title, setTitle] = useState(book?.title ?? "")
  const [author, setAuthor] = useState(book?.author ?? "")
  const [note, setNote] = useState(book?.note ?? "")
  const [collectionId, setCollectionId] = useState(book?.collectionId ?? collection.id)
  const [links, setLinks] = useState<LinkDraft[]>(() => (book?.links.length ? book.links.map(draft) : [draft()]))
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)

  const room = MAX_PHOTOS - photos.length
  const fieldId = (name: string) => `${uid}-${name}`
  const focus = (name: string) => document.getElementById(fieldId(name))?.focus()

  async function addPhotos(files: FileList | File[] | null) {
    const images = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"))
    if (images.length === 0) return
    if (images.length > room) toast(`Solo caben ${MAX_PHOTOS} fotos por libro. Se han añadido las primeras ${room}.`)
    setBusy(true)
    try {
      const ready = await Promise.all(images.slice(0, room).map(resizeBookPhoto))
      setPhotos((prev) => [...new Set([...prev, ...ready])].slice(0, MAX_PHOTOS))
    } catch {
      toast.error("No se ha podido leer alguna de las fotos. Prueba con otra.")
    } finally {
      setBusy(false)
    }
  }

  /** Comprueba título y autor. Si falta algo, lo marca, enfoca el primer campo y devuelve `false`. */
  function checkDetails() {
    const next = {
      title: title.trim() ? undefined : "Escribe el título.",
      author: author.trim() ? undefined : "Escribe quién lo ha escrito.",
    }
    setErrors((prev) => ({ ...prev, ...next }))
    if (next.title) return focus("title"), false
    if (next.author) return focus("author"), false
    return true
  }

  /** Comprueba que cada enlace escrito sea una web. */
  function checkLinks() {
    const bad: Record<number, string> = {}
    links.forEach(({ url }, i) => {
      if (url.trim() && !parseUrl(url)) bad[i] = "Este enlace no parece una web. Cópialo entero desde la tienda."
    })
    const first = Object.keys(bad)[0]
    setErrors((prev) => ({ ...prev, links: first ? bad : undefined }))
    if (first) return focus(`link-${first}`), false
    return true
  }

  const toInput = (): BookInput => ({
    collectionId,
    title: title.trim(),
    author: author.trim(),
    photos,
    note: note.trim() || null,
    links: [...new Set(links.map((l) => normalizeUrl(l.url)).filter(Boolean))],
  })

  /** Hay algo escrito que se perdería al cerrar. */
  const dirty = photos.length > 0 || title.trim() !== "" || author.trim() !== "" || note.trim() !== "" || links.some((l) => l.url.trim() !== "")

  return {
    fieldId,
    focus,
    photos,
    room,
    busy,
    addPhotos,
    makeCover: (i: number) => setPhotos((prev) => [prev[i], ...prev.filter((_, j) => j !== i)]),
    removePhoto: (i: number) => setPhotos((prev) => prev.filter((_, j) => j !== i)),
    title,
    setTitle,
    author,
    setAuthor,
    note,
    setNote,
    collectionId,
    setCollectionId,
    links,
    setLink: (i: number, url: string) => setLinks((prev) => prev.map((l, j) => (j === i ? { ...l, url } : l))),
    addLink: () => setLinks((prev) => [...prev, draft()]),
    removeLink: (i: number) => setLinks((prev) => (prev.length === 1 ? [draft()] : prev.filter((_, j) => j !== i))),
    errors,
    checkDetails,
    checkLinks,
    toInput,
    dirty,
  }
}

export type BookDraft = ReturnType<typeof useBookDraft>
