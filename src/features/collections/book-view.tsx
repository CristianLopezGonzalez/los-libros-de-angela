import { ArrowLeft, BookCheck, Heart, Pencil } from "lucide-react"
import { toast } from "sonner"
import { useState, type MouseEvent, type ReactNode } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"

import { Avatar } from "@/components/common/avatar"
import { PillButton } from "@/components/common/pill-button"
import { CoverGlow } from "@/components/common/cover-glow"
import { StoreLink } from "@/components/common/store-link"
import { DeleteBookButton } from "@/features/collections/delete-book-button"
import { ReserveAction } from "@/features/collections/reserve-action"
import { OwnedButton } from "@/features/shelf/owned-button"
import { useShelf } from "@/features/shelf/use-shelf"
import type { Category } from "@/lib/categories"
import { coverSrc } from "@/lib/covers"
import { useBooks, type Book } from "@/lib/data"
import { cn } from "@/lib/utils"

/*
 * Página de un libro (diseño «portada de fondo», elegido el 30-11-2026): la portada difuminada tiñe la cabecera.
 * Orden: qué libro es → acción principal → nota y dónde comprarlo.
 */

type BookViewProps = { book: Book; collection: Category; isAngela: boolean; onEdit: () => void }

export function BookView(props: BookViewProps) {
  return <Backdrop {...props} />
}

/* ───────────── A · Portada de fondo ───────────── */

function Backdrop({ book, collection, isAngela, onEdit }: BookViewProps) {
  return (
    <>
      {/* Cabecera a sangre: la portada difuminada llena el fondo */}
      <section className="relative -mx-5 -mt-20 overflow-hidden px-5 pt-20 pb-12 md:-mx-10 md:-mt-14 md:px-10 md:pt-14 md:pb-16 lg:-mx-14 lg:px-14">
        <CoverGlow src={book.photos[0]} className="opacity-70 dark:opacity-55" fade="to-background" softEdges />
        <div className="relative">
          <BackLink collection={collection} />
          <div className="mt-8 grid items-end gap-8 md:grid-cols-[minmax(0,260px)_1fr] md:gap-12 lg:gap-16">
            <Gallery book={book} width="min(260px, 64vw)" />
            <div className="min-w-0 pb-1">
              <Meta book={book} collection={collection} size="lg" showPriority={!isAngela} />
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <PrimaryAction book={book} isAngela={isAngela} />
              </div>
              {isAngela && <AngelaTools book={book} backTo={`/coleccion/${collection.slug}`} onEdit={onEdit} className="mt-4" />}
            </div>
          </div>
        </div>
      </section>

      <div className={cn("mt-10 grid max-w-[1040px] gap-5", book.note && "md:grid-cols-2")}>
        <NoteCard book={book} />
        <LinksCard book={book} isAngela={isAngela} />
      </div>
    </>
  )
}

/* ───────────── Piezas comunes ───────────── */

function Meta({ book, collection, size, center = false, showPriority = false }: { book: Book; collection: Category; size: "md" | "lg"; center?: boolean; showPriority?: boolean }) {
  const { Icon } = collection
  return (
    <div className={cn("min-w-0", center && "text-center")}>
      <p className={cn("inline-flex items-center gap-1.5 rounded-full bg-background/60 px-2.5 py-1 text-[13px] font-medium text-foreground/75 backdrop-blur-sm", center && "mx-auto")}>
        <Icon className="size-4" /> {collection.label}
      </p>
      <h1
        className={cn(
          "mt-3 font-heading font-extrabold tracking-[-0.035em] text-balance",
          size === "lg" ? "text-[clamp(32px,4.6vw,56px)]" : "text-[clamp(28px,3.4vw,40px)]",
          "leading-[1.04]",
        )}
      >
        {book.title}
      </h1>
      <p className={cn("mt-2 text-muted-foreground", size === "lg" ? "text-[19px]" : "text-[17px]")}>{book.author}</p>
      {/* Angela ya lo ve en su botón «Te hace mucha ilusión». */}
      {showPriority && book.priority && !book.ownedAt && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-rose-600/10 px-3 py-1.5 text-[14px] font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          <Heart className="size-4 fill-current" aria-hidden="true" /> Le hace mucha ilusión
        </p>
      )}
    </div>
  )
}

/** Herramientas de Angela: «Ya lo tengo» y editar, discretas para no competir con lo principal. */
function AngelaTools({ book, backTo, onEdit, className }: { book: Book; backTo: string; onEdit: () => void; className?: string }) {
  const { markBook } = useShelf()
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {!book.ownedAt && <OwnedButton title={book.title} from="lista" onConfirm={(entry) => markBook(book, entry)} />}
      {!book.ownedAt && <PriorityToggle book={book} />}
      <PillButton variant="ghost" onClick={onEdit}>
        <Pencil /> Editar
      </PillButton>
      {!book.ownedAt && <DeleteBookButton book={book} backTo={backTo} />}
    </div>
  )
}

/** «Me hace mucha ilusión»: Angela lo activa o lo quita. La familia lo ve con un corazón y esos libros salen primero. */
function PriorityToggle({ book }: { book: Book }) {
  const [, setBooks] = useBooks()
  const on = !!book.priority
  function toggle() {
    setBooks((prev) => prev.map((b) => (b.id === book.id ? { ...b, priority: !on } : b)))
    toast.success(on ? "Ya no sale como prioridad" : "Marcado: te hace mucha ilusión", {
      description: on ? undefined : "Saldrá primero en su colección y con un corazón.",
    })
  }
  return (
    <PillButton variant={on ? "secondary" : "ghost"} aria-pressed={on} onClick={toggle} className={cn(on && "text-rose-700 dark:text-rose-300")}>
      <Heart className={cn(on && "fill-current")} /> {on ? "Te hace mucha ilusión" : "Me hace mucha ilusión"}
    </PillButton>
  )
}

/** Reservar, o el aviso de que ya está en la estantería. */
function PrimaryAction({ book, isAngela }: { book: Book; isAngela: boolean }) {
  const { giveBack } = useShelf()
  if (!book.ownedAt) return <ReserveAction book={book} />
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="inline-flex items-center gap-2 rounded-full bg-foreground/[0.07] px-4 py-2.5 text-[14px] font-medium">
        <BookCheck className="size-4" /> {isAngela ? "Está en tu estantería" : "Angela ya lo tiene en su estantería"}
      </p>
      {isAngela && (
        <PillButton variant="ghost" onClick={() => giveBack(book)}>
          Devolver a la lista
        </PillButton>
      )}
    </div>
  )
}

function Note({ book }: { book: Book }) {
  if (!book.note) return null
  return (
    <figure>
      <figcaption className="flex items-center gap-2 text-[13px] font-semibold text-muted-foreground">
        <Avatar name="Angela" photo={null} className="size-6 text-[11px]" /> Nota de Angela
      </figcaption>
      <blockquote className="mt-3 text-[16px] leading-relaxed text-pretty whitespace-pre-line">{book.note}</blockquote>
    </figure>
  )
}

function Links({ book, isAngela }: { book: Book; isAngela: boolean }) {
  return (
    <div>
      <h2 className="text-[13px] font-semibold text-muted-foreground">Dónde comprarlo</h2>
      {book.links.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {book.links.map((url) => (
            <li key={url}>
              <StoreLink url={url} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground text-pretty">
          {isAngela ? "Aún no hay ningún enlace. Con uno de Amazon o Casa del Libro es más fácil acertar con la edición." : "Angela no ha puesto ninguna tienda."}
        </p>
      )}
    </div>
  )
}

function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-[22px] bg-card p-5 ring-1 ring-foreground/[0.07] sm:p-6">{children}</div>
}

function NoteCard({ book }: { book: Book }) {
  return book.note ? (
    <Card>
      <Note book={book} />
    </Card>
  ) : null
}

function LinksCard({ book, isAngela }: { book: Book; isAngela: boolean }) {
  return (
    <Card>
      <Links book={book} isAngela={isAngela} />
    </Card>
  )
}

/** Fotos del libro: la grande y, si hay más de una, miniaturas para cambiarla. */
function Gallery({ book, width, center = false }: { book: Book; width: string; center?: boolean }) {
  const { photos, title } = book
  const [current, setCurrent] = useState(0)
  const index = Math.min(current, photos.length - 1)
  const shown = photos[index]
  return (
    <div className={cn(center ? "mx-auto" : "mx-auto md:mx-0")} style={{ width }}>
      {shown ? (
        <div className="grid aspect-[2/3] place-items-center">
          <img
            src={coverSrc(shown)}
            alt={index === 0 ? `Portada de ${title}` : `${title}, foto ${index + 1}`}
            className="max-h-full max-w-full rounded-[4px_8px_8px_4px] object-contain shadow-[0_24px_50px_-12px_rgb(0_0_0/0.45),0_2px_6px_rgb(0_0_0/0.15)]"
          />
        </div>
      ) : (
        <div className="grid aspect-[2/3] place-items-center rounded-[4px_8px_8px_4px] bg-foreground/[0.06] p-6 text-center text-[16px] font-semibold">{title}</div>
      )}
      {photos.length > 1 && (
        <ul className="mt-5 flex justify-center gap-3" aria-label="Fotos del libro">
          {photos.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`Ver foto ${i + 1} de ${photos.length}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "block w-12 overflow-hidden rounded-[4px_6px_6px_4px] outline-offset-2 transition-[opacity,box-shadow] duration-150 ease-out",
                  i === index ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "opacity-60 hover:opacity-100",
                )}
              >
                <img src={coverSrc(src)} alt="" className="aspect-[2/3] w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Vuelve a la colección. Si se llegó desde la cuadrícula, usa «atrás» para conservar el scroll. */
export function BackLink({ collection }: { collection: Category | undefined }) {
  const location = useLocation()
  const navigate = useNavigate()
  const to = collection ? `/coleccion/${collection.slug}` : "/"
  const onClick = (e: MouseEvent) => {
    if (!location.state?.fromGrid) return
    e.preventDefault()
    navigate(-1)
  }
  return (
    <Link
      to={to}
      onClick={onClick}
      className="-ml-3 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-muted-foreground transition-colors duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground"
    >
      <ArrowLeft className="size-4" /> {collection?.label ?? "Inicio"}
    </Link>
  )
}
