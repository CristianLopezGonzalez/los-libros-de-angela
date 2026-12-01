import { Plus } from "lucide-react"
import { useState } from "react"
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { PageHeader } from "@/components/common/page-header"
import { Segmented } from "@/components/common/segmented"
import { useCategories, type Category } from "@/lib/categories"
import { bookUrl, useBooks, useCatalogLoaded, type Book } from "@/lib/data"
import { PageLoading } from "@/components/common/page-loading"
import { useReservationRules } from "@/lib/reservations"
import { BookCard } from "@/features/collections/book-card"
import { CreateBookDialog } from "@/features/collections/create-book-dialog"

type Filter = "todos" | "disponibles"
const FILTERS: { value: Filter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "disponibles", label: "Disponibles" },
]

/**
 * Ruta /coleccion/:slug (y /coleccion/:slug/nuevo, que abre encima el modal de crear libro).
 * La `key` reinicia el filtro al cambiar de colección.
 */
export function CollectionRoute({ creating = false }: { creating?: boolean }) {
  const { slug } = useParams()
  const categories = useCategories()
  const category = categories.find((c) => c.slug === slug)
  const loaded = useCatalogLoaded()
  if (!loaded) return <PageLoading />
  if (!category) return <Navigate to="/" replace />
  return <CollectionPage key={category.id} category={category} categories={categories} creating={creating} />
}

/** Página de una colección: cuadrícula de portadas. Cada libro tiene su propia página. */
function CollectionPage({ category, categories, creating }: { category: Category; categories: Category[]; creating: boolean }) {
  const [books] = useBooks()
  const { isAngela, visibleStatusOf } = useReservationRules()
  const [filter, setFilter] = useState<Filter>("todos")
  const [params] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  // Los que más ilusión le hacen, primero (el resto mantiene su orden).
  const inCollection = books.filter((b) => b.collectionId === category.id && !b.ownedAt).sort((a, b) => Number(!!b.priority) - Number(!!a.priority))
  const available = inCollection.filter((b) => visibleStatusOf(b.id) === "available")
  const shown = filter === "disponibles" && !isAngela ? available : inCollection
  const base = `/coleccion/${category.slug}`

  // Enlaces antiguos (?libro=id) llevan a la nueva página del libro.
  const legacy = params.get("libro")
  if (legacy) return <Navigate to={`${base}/${legacy}`} replace />
  // Solo Angela crea libros: a los demás, /nuevo los deja en la colección.
  if (creating && !isAngela) return <Navigate to={base} replace />

  // Si se abrió desde el botón, cerrar es «atrás»; si se llegó con el enlace directo, vuelve a la colección.
  const closeCreate = () => (location.state?.fromCollection ? navigate(-1) : navigate(base, { replace: true }))
  function created(book: Book) {
    toast.success("Libro publicado", { description: `«${book.title}» ya está en ${categories.find((c) => c.id === book.collectionId)?.label ?? "su sección"}.` })
    navigate(bookUrl(book, categories) ?? base, { replace: true })
  }

  const intro =
    inCollection.length === 0
      ? undefined
      : isAngela
        ? `${inCollection.length} ${inCollection.length === 1 ? "libro" : "libros"}`
        : `${inCollection.length} ${inCollection.length === 1 ? "libro" : "libros"} · ${available.length} ${available.length === 1 ? "disponible" : "disponibles"}`

  return (
    <article className="pb-10">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <PageHeader title={category.label} intro={intro} />
        {isAngela && <CreateBookLink to={`${base}/nuevo`} />}
      </div>
      <CreateBookDialog
        open={creating}
        session={location.key}
        collection={category}
        collections={categories}
        onClose={closeCreate}
        onCreated={created}
      />

      {inCollection.length === 0 ? (
        <EmptyState
          title="Todavía no hay libros aquí"
          text={isAngela ? "Crea el primero: el formulario ya sabe que va en esta colección." : "Angela aún no ha publicado ningún libro en esta colección."}
        />
      ) : (
        <>
          {!isAngela && (
            <div className="mt-8">
              <Segmented name="filtro" label="Mostrar" value={filter} options={FILTERS} onChange={setFilter} />
            </div>
          )}
          {shown.length === 0 ? (
            <EmptyState title="Todo reservado" text="Todos los libros de esta colección ya los ha reservado alguien. Mira en las demás colecciones." />
          ) : (
            <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-x-5 gap-y-9 sm:grid-cols-[repeat(auto-fill,minmax(170px,1fr))] sm:gap-x-7">
              {shown.map((book) => (
                <BookCard key={book.id} book={book} status={visibleStatusOf(book.id)} to={`${base}/${book.id}`} />
              ))}
            </ul>
          )}
        </>
      )}
    </article>
  )
}

function CreateBookLink({ to }: { to: string }) {
  return (
    <Link
      to={to}
      state={{ fromCollection: true }}
      className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-[15px] font-medium text-primary-foreground transition-[background-color,transform] duration-150 ease-out hover:bg-primary/90 active:scale-[0.97] motion-reduce:active:scale-100 [&_svg]:size-4"
    >
      <Plus /> Crear libro
    </Link>
  )
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-10 rounded-[20px] border border-dashed border-border px-6 py-12 text-center">
      <h2 className="text-[18px] font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mx-auto mt-2 max-w-[44ch] text-[15px] leading-relaxed text-muted-foreground text-pretty">{text}</p>
    </div>
  )
}
