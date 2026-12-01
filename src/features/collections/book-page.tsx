import { useState } from "react"
import { Navigate, useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"

import { BookForm } from "@/features/collections/book-form"
import { NO_SPACE, type BookInput } from "@/features/collections/use-book-draft"
import { BackLink, BookView } from "@/features/collections/book-view"
import { useCategories, type Category } from "@/lib/categories"
import { coverSrc } from "@/lib/covers"
import { bookUrl, useBooks, useCatalogLoaded, type Book } from "@/lib/data"
import { PageLoading } from "@/components/common/page-loading"
import { useReservationRules } from "@/lib/reservations"


/** Ruta /coleccion/:slug/:bookId. Si el libro está en otra colección, corrige la URL. */
export function BookRoute() {
  const { slug, bookId } = useParams()
  const categories = useCategories()
  const [books] = useBooks()
  const book = books.find((b) => b.id === bookId)
  const collection = categories.find((c) => c.id === book?.collectionId)
  const loaded = useCatalogLoaded()
  if (!loaded) return <PageLoading label="Cargando el libro…" />

  if (!book || !collection) {
    const fallback = categories.find((c) => c.slug === slug)
    return <MissingBook collection={fallback} />
  }
  if (collection.slug !== slug) return <Navigate to={`/coleccion/${collection.slug}/${book.id}`} replace />
  // La `key` cierra el modo edición al pasar de un libro a otro.
  return <BookPage key={book.id} book={book} collection={collection} categories={categories} />
}

type BookPageProps = { book: Book; collection: Category; categories: Category[] }

/** Página de un libro: todo lo que Angela ha publicado sobre él y el botón de reservar. Angela puede editarlo aquí mismo. */
function BookPage({ book, collection, categories }: BookPageProps) {
  const [, setBooks] = useBooks()
  const { isAngela } = useReservationRules()
  const [editing, setEditing] = useState(false)
  const navigate = useNavigate()

  function save(input: BookInput) {
    const updated: Book = { ...book, ...input }
    if (!setBooks((prev) => prev.map((b) => (b.id === book.id ? updated : b)))) return toast.error(NO_SPACE)
    setEditing(false)
    toast.success("Cambios guardados")
    if (updated.collectionId !== book.collectionId) navigate(bookUrl(updated, categories) ?? "/", { replace: true })
    window.scrollTo({ top: 0 })
  }

  if (editing && isAngela) {
    return (
      <article className="pb-10">
        <BackLink collection={collection} />
        <header className="mt-6 flex items-center gap-4">
          {book.photos[0] && (
            <img src={coverSrc(book.photos[0])} alt="" className="aspect-[2/3] w-12 shrink-0 rounded-[3px_6px_6px_3px] object-cover shadow-[0_6px_14px_rgb(0_0_0/0.16)]" />
          )}
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-muted-foreground">Editando</p>
            <h1 className="font-heading text-[clamp(26px,3.2vw,36px)] leading-[1.08] font-extrabold tracking-[-0.03em] text-balance">{book.title}</h1>
          </div>
        </header>
        <div className="mt-8">
          <BookForm book={book} collection={collection} collections={categories} onSubmit={save} onCancel={() => setEditing(false)} />
        </div>
      </article>
    )
  }

  return (
    <article className="pb-10">
      <BookView book={book} collection={collection} isAngela={isAngela} onEdit={() => setEditing(true)} />
    </article>
  )
}

function MissingBook({ collection }: { collection: Category | undefined }) {
  return (
    <article className="pb-10">
      <BackLink collection={collection} />
      <Notice title="Este libro ya no está aquí" text="Puede que Angela lo haya quitado o que el enlace esté mal copiado." />
    </article>
  )
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-10 rounded-[20px] border border-dashed border-border px-6 py-12 text-center">
      <h2 className="text-[18px] font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mx-auto mt-2 max-w-[44ch] text-[15px] leading-relaxed text-muted-foreground text-pretty">{text}</p>
    </div>
  )
}
