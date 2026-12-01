import { ArrowRight, NotebookPen, Undo2, X } from "lucide-react"
import { Dialog } from "radix-ui"
import { useId, useState, type KeyboardEvent, type MouseEvent } from "react"
import { Link } from "react-router-dom"

import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { CoverGlow } from "@/components/common/cover-glow"
import { PillButton } from "@/components/common/pill-button"
import { Segmented } from "@/components/common/segmented"
import { NotesPanel, RatingReview } from "@/features/shelf/reading-extras"
import { useShelf } from "@/features/shelf/use-shelf"
import type { Category } from "@/lib/categories"
import { coverSrc } from "@/lib/covers"
import { bookUrl, type Book, type Reading, type ReadingStatus } from "@/lib/data"
import { percentOf, READING_STATUS, readingOf } from "@/lib/reading"
import { cn } from "@/lib/utils"

const STATUS_OPTIONS = (Object.keys(READING_STATUS) as ReadingStatus[]).map((value) => ({ value, label: READING_STATUS[value] }))
const shortDate = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" })

/** A partir de este ancho caben a la vez la ficha y el panel de notas. */
const WIDE = "(min-width: 1024px)"
const isWide = () => matchMedia(WIDE).matches

type Props = { book: Book | null; categories: Category[]; onClose: () => void }

/**
 * Ficha de lectura: panel lateral flotante a toda altura (a juego con el menú).
 * Sus notas y citas salen a la vez en un panel en el centro (en pantallas anchas);
 * en el móvil no caben los dos, así que se abren desde un botón de la ficha.
 * Todo vive dentro de un único diálogo para que el foco y Escape funcionen en los dos paneles.
 */
export function ReadingDialog({ book, categories, onClose }: Props) {
  const [notesOpen, setNotesOpen] = useState(false)
  const [shownId, setShownId] = useState(book?.id)
  if (shownId !== book?.id) {
    setShownId(book?.id)
    setNotesOpen(false)
  }
  // Pulsar en el hueco vacío (no en un panel) cierra, como al pulsar fuera de un diálogo.
  const closeOnBackdrop = (e: MouseEvent) => {
    if (e.target !== e.currentTarget) return
    if (notesOpen && !isWide()) setNotesOpen(false)
    else onClose()
  }

  return (
    <Dialog.Root open={book !== null} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/25 duration-150 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <Dialog.Content
          aria-describedby={undefined}
          onClick={closeOnBackdrop}
          // En el móvil, Escape cierra primero las notas y luego la ficha.
          onEscapeKeyDown={(e) => {
            // Editando una nota, Escape solo cancela la edición.
            if ((e.target as HTMLElement | null)?.closest("[data-editing-note]")) return e.preventDefault()
            if (notesOpen && !isWide()) {
              e.preventDefault()
              setNotesOpen(false)
            }
          }}
          // Los avisos («Deshacer») viven fuera de la ficha: pulsarlos no debe cerrarla.
          onInteractOutside={(e) => {
            if ((e.target as HTMLElement | null)?.closest("[data-sonner-toaster]")) e.preventDefault()
          }}
          className="fixed inset-0 z-50 flex justify-end gap-3 p-3 outline-none duration-200 data-closed:animate-out data-closed:fade-out-0"
        >
          {book && (
            <>
              <div
                onClick={closeOnBackdrop}
                className={cn(
                  "min-w-0 items-center justify-center",
                  notesOpen ? "fixed inset-0 z-20 flex bg-black/30 p-3 lg:static lg:z-auto lg:flex-1 lg:bg-transparent lg:p-0" : "hidden lg:flex lg:flex-1",
                )}
              >
                <NotesModal key={book.id} book={book} onBack={() => setNotesOpen(false)} />
              </div>
              <aside className="flex w-full flex-col overflow-hidden overflow-y-auto rounded-[24px] border border-foreground/[0.08] bg-popover text-popover-foreground shadow-lg duration-200 ease-(--ease-out) animate-in fade-in-0 slide-in-from-right-10 sm:max-w-[440px] motion-reduce:animate-none">
                <SheetBody key={book.id} book={book} categories={categories} onClose={onClose} onOpenNotes={() => setNotesOpen(true)} />
              </aside>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** Panel central con las notas y las citas del libro. */
function NotesModal({ book, onBack }: { book: Book; onBack: () => void }) {
  const count = readingOf(book).notes?.length ?? 0
  return (
    <section
      aria-labelledby={`notes-${book.id}`}
      className={cn(
        "flex w-full max-w-220 flex-col overflow-hidden rounded-[24px] border border-foreground/[0.08] bg-popover text-popover-foreground shadow-lg duration-200 ease-(--ease-out) animate-in fade-in-0 zoom-in-[0.97] motion-reduce:animate-none",
        // Sin nada apuntado, el panel solo ocupa lo que necesita; con entradas, se hace grande.
        count > 0 ? "h-full max-h-205" : "max-h-full",
      )}
    >
      <header className="flex shrink-0 items-center gap-3 px-6 pt-5 pb-2">
        <div className="min-w-0 flex-1">
          <h2 id={`notes-${book.id}`} className="text-[20px] font-bold tracking-[-0.02em]">
            Notas y citas
          </h2>
          <p className="truncate text-[14px] text-muted-foreground">{book.title}</p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground/[0.06] text-muted-foreground transition-[background-color,color] duration-150 ease-out hover:bg-foreground/[0.1] hover:text-foreground lg:hidden"
        >
          <X className="size-[18px]" />
          <span className="sr-only">Volver a la ficha</span>
        </button>
      </header>
      <NotesPanel book={book} className="flex-1" />
    </section>
  )
}

type SheetBodyProps = { book: Book; categories: Category[]; onClose: () => void; onOpenNotes: () => void }

function SheetBody({ book, categories, onClose, onOpenNotes }: SheetBodyProps) {
  const id = useId()
  const { setReading } = useShelf()
  const r = readingOf(book)
  const collection = categories.find((c) => c.id === book.collectionId)
  const notes = r.notes ?? []

  return (
    <div className="relative flex min-h-full flex-1 flex-col">
      <Dialog.Close className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-background/70 text-muted-foreground backdrop-blur transition-[background-color,color] duration-150 ease-out hover:bg-background hover:text-foreground">
        <X className="size-[18px]" />
        <span className="sr-only">Cerrar</span>
      </Dialog.Close>

      {/* El libro, sobre el color de su portada. Crece con el hueco que sobre, pero nunca encoge por debajo de su contenido. */}
      <div className="relative flex min-h-[300px] flex-[1_0_auto] flex-col justify-center overflow-hidden px-6 pt-12 pb-6">
        <CoverGlow src={book.photos[0]} className="opacity-75 dark:opacity-55" fade="none" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-popover" />
        <div className="relative flex flex-col items-center gap-5 text-center">
          <CoverImg book={book} className="w-[clamp(130px,22vh,190px)]" />
          <div className="min-w-0">
            <Dialog.Title className="font-heading text-[24px] leading-snug font-bold tracking-[-0.02em] text-balance">{book.title}</Dialog.Title>
            <p className="mt-1 text-[15px] text-muted-foreground">{book.author}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-7 px-6 pt-2 pb-7">
        <Progress book={book} reading={r} />
        <div className="grid gap-2">
          <span className="text-[13px] font-semibold text-muted-foreground">Estado</span>
          <div className="overflow-x-auto pb-0.5 max-sm:[&_label>span]:px-2.5 max-sm:[&_label>span]:text-[12.5px]">
            <Segmented name={`${id}-status`} label="Estado de lectura" value={r.status} options={STATUS_OPTIONS} onChange={(s) => setReading(book, { status: s })} />
          </div>
        </div>
        {(r.status === "leido" || r.status === "abandonado") && <RatingReview book={book} />}
        {/* En pantallas anchas las notas ya están a la vista en el panel central. */}
        <button
          type="button"
          onClick={onOpenNotes}
          className="flex h-12 items-center gap-3 rounded-[14px] bg-foreground/[0.05] px-4 text-left text-[15px] font-medium transition-colors duration-150 ease-out hover:bg-foreground/[0.09] lg:hidden"
        >
          <NotebookPen className="size-[18px] text-muted-foreground" />
          <span className="flex-1">Notas y citas</span>
          {notes.length > 0 && <span className="text-[14px] text-muted-foreground tabular-nums">{notes.length}</span>}
          <ArrowRight className="size-4 text-muted-foreground" />
        </button>
        <Meta reading={r} collection={collection} />
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border px-6 py-4">
        <Actions book={book} categories={categories} collection={collection} onClose={onClose} />
      </div>
    </div>
  )
}

/** Progreso sin recuadro: porcentaje y barra, y debajo la frase editable. */
function Progress({ book, reading: r }: { book: Book; reading: Reading }) {
  const pct = percentOf(r)
  const showBar = pct !== null && r.status !== "pendiente"
  return (
    <div>
      {showBar && (
        <div className="flex items-center gap-3">
          <Bar pct={pct} className="flex-1" />
          <span className="w-12 text-right text-[18px] font-extrabold tracking-[-0.02em] tabular-nums">{pct} %</span>
        </div>
      )}
      <div className={cn(showBar && "mt-3")}>
        <ProgressFields book={book} reading={r} />
      </div>
    </div>
  )
}

/** Procedencia y fechas en una línea discreta. */
function Meta({ reading: r, collection }: { reading: Reading; collection: Category | undefined }) {
  const parts = [
    collection ? `De «${collection.label}»` : "Añadido directamente",
    r.startedAt && `Empezado el ${shortDate.format(new Date(r.startedAt))}`,
    r.finishedAt && `Terminado el ${shortDate.format(new Date(r.finishedAt))}`,
  ].filter(Boolean)
  return <p className="text-[13px] leading-relaxed text-muted-foreground">{parts.join(" · ")}</p>
}

/* ───────── Piezas ───────── */

/**
 * Los campos como una frase: «Voy por la página [430] de [1000]».
 * Si está pendiente solo se pide el total; si está leído, se muestra completo.
 */
function ProgressFields({ book, reading: r }: { book: Book; reading: Reading }) {
  const { setReading } = useShelf()
  const [pages, setPages] = useState(r.pages ? String(r.pages) : "")
  const [current, setCurrent] = useState(String(r.currentPage))
  const [seen, setSeen] = useState({ pages: r.pages, current: r.currentPage })
  if (seen.pages !== r.pages || seen.current !== r.currentPage) {
    setSeen({ pages: r.pages, current: r.currentPage })
    setPages(r.pages ? String(r.pages) : "")
    setCurrent(String(r.currentPage))
  }
  const commitPages = () => {
    const n = Number(pages)
    if (Number.isInteger(n) && n >= 1 && n !== r.pages) setReading(book, { pages: n })
    else setPages(r.pages ? String(r.pages) : "")
  }
  const commitCurrent = () => {
    const n = Number(current)
    if (Number.isInteger(n) && n >= 0 && n !== r.currentPage) setReading(book, { currentPage: n, status: r.status === "pendiente" ? "leyendo" : r.status })
    else setCurrent(String(r.currentPage))
  }
  const onEnter = (e: KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && e.currentTarget.blur()
  const input = "h-10 w-[76px] rounded-[10px] border border-input bg-background px-2.5 text-center text-[15px] font-semibold tabular-nums outline-none transition-[border-color,box-shadow] duration-150 ease-out focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"

  const pagesInput = (
    <input type="number" inputMode="numeric" min={1} aria-label="Páginas del libro" value={pages} onChange={(e) => setPages(e.target.value)} onBlur={commitPages} onKeyDown={onEnter} className={input} />
  )

  if (r.status === "pendiente" || r.pages == null)
    return (
      <p className="flex flex-wrap items-center gap-2 text-[15px]">
        Tiene {pagesInput} páginas
        {r.pages == null && <span className="basis-full text-[13px] text-muted-foreground">Añade las páginas para ver tu progreso.</span>}
      </p>
    )
  if (r.status === "leido")
    return (
      <p className="flex flex-wrap items-center gap-2 text-[15px]">
        Leído entero: {pagesInput} páginas
      </p>
    )
  return (
    <p className="flex flex-wrap items-center gap-2 text-[15px]">
      Voy por la página
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={r.pages}
        aria-label="Página por la que voy"
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
        onBlur={commitCurrent}
        onKeyDown={onEnter}
        className={input}
      />
      de {pagesInput}
    </p>
  )
}

function Actions({ book, categories, collection, onClose }: { book: Book; categories: Category[]; collection: Category | undefined; onClose: () => void }) {
  const { giveBack, remove } = useShelf()
  return (
    <>
      {collection && (
        <Link
          to={bookUrl(book, categories) ?? "/"}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground/[0.06] px-4 text-[14px] font-medium transition-colors duration-150 ease-out hover:bg-foreground/[0.1]"
        >
          Ver ficha del libro <ArrowRight className="size-4" />
        </Link>
      )}
      <span className="flex-1" />
      {collection ? (
        <ConfirmDialog
          trigger={
            <PillButton variant="ghost">
              <Undo2 /> Devolver a deseos
            </PillButton>
          }
          title={`¿Devolver «${book.title}» a deseos?`}
          description={`Saldrá de tu estantería (con su progreso de lectura) y volverá a «${collection.label}».`}
          confirmLabel="Devolver a deseos"
          onConfirm={() => {
            giveBack(book)
            onClose()
          }}
        />
      ) : (
        <ConfirmDialog
          destructive
          trigger={<PillButton variant="ghost">Quitar de la estantería</PillButton>}
          title={`¿Quitar «${book.title}» de la estantería?`}
          description="Desaparecerá de tu estantería junto con su progreso de lectura."
          confirmLabel="Quitar"
          onConfirm={() => {
            remove(book)
            onClose()
          }}
        />
      )}
    </>
  )
}

function Bar({ pct, className }: { pct: number; className?: string }) {
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progreso de lectura" className={cn("h-2 overflow-hidden rounded-full bg-foreground/[0.12]", className)}>
      <div className="h-full rounded-full bg-primary transition-[width] duration-300 ease-(--ease-out) motion-reduce:transition-none" style={{ width: `${pct}%` }} />
    </div>
  )
}

function CoverImg({ book, className }: { book: Book; className?: string }) {
  return book.photos[0] ? (
    <img src={coverSrc(book.photos[0])} alt="" className={cn("aspect-[2/3] rounded-[3px_6px_6px_3px] object-cover shadow-[0_16px_32px_-12px_rgb(0_0_0/0.5)]", className)} />
  ) : (
    <span className={cn("grid aspect-[2/3] place-items-center rounded-[3px_6px_6px_3px] bg-foreground/[0.08] p-2 text-center text-[11px] font-semibold", className)}>{book.title}</span>
  )
}
