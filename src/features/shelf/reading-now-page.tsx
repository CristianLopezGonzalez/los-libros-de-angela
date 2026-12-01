import { BookOpen, BookPlus, CheckCheck, ChevronDown, ChevronUp, LibraryBig, NotebookPen, Quote } from "lucide-react"
import { Link } from "react-router-dom"
import { useState } from "react"

import { CoverGlow } from "@/components/common/cover-glow"
import { PageHeader } from "@/components/common/page-header"
import { PillButton } from "@/components/common/pill-button"
import { ReadingDialog } from "@/features/shelf/reading-dialog"
import { ShelfGate } from "@/features/shelf/shelf-page"
import { useShelf } from "@/features/shelf/use-shelf"
import { useCategories } from "@/lib/categories"
import { coverSrc } from "@/lib/covers"
import { readingOf, useBooks, type Book } from "@/lib/data"
import { percentOf } from "@/lib/reading"
import { cn } from "@/lib/utils"

const dayMonth = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long" })

/** Leyendo ahora: la «mesita de noche» de Angela. Un libro protagonista y formas rápidas de apuntar por dónde va. */
export function ReadingNowPage() {
  return (
    <ShelfGate>
      <ReadingNow />
    </ShelfGate>
  )
}

function ReadingNow() {
  const { shelf, setReading } = useShelf()
  const categories = useCategories()
  const [openId, setOpenId] = useState<string | null>(null)
  // Orden elegido por Angela con las flechas (guardado en Supabase como posición de cada lectura);
  // los que no tienen posición, por fecha de inicio (el último, delante).
  const [, setBooks] = useBooks()
  const order = shelf
    .filter((b) => b.reading?.position != null)
    .sort((a, b) => (a.reading!.position ?? 0) - (b.reading!.position ?? 0))
    .map((b) => b.id)
  const setOrder = (ids: string[]) =>
    setBooks((prev) =>
      prev.map((b) => {
        const i = ids.indexOf(b.id)
        return i === -1 || !b.reading || b.reading.position === i ? b : { ...b, reading: { ...b.reading, position: i } }
      }),
    )
  const reading = shelf
    .filter((b) => readingOf(b).status === "leyendo")
    .sort((a, b) => {
      const ia = order.indexOf(a.id)
      const ib = order.indexOf(b.id)
      if (ia !== -1 || ib !== -1) return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib)
      return (readingOf(b).startedAt ?? "").localeCompare(readingOf(a).startedAt ?? "")
    })
  const [main, ...others] = reading

  /** Mueve un libro una posición. Subir el primero de la lista lo cambia por el principal. */
  function move(id: string, dir: -1 | 1) {
    const ids = reading.map((b) => b.id)
    const i = ids.indexOf(id)
    const j = i + dir
    if (j < 0 || j >= ids.length) return
    ;[ids[i], ids[j]] = [ids[j], ids[i]]
    setOrder(ids)
  }
  const pending = shelf.filter((b) => readingOf(b).status === "pendiente")

  return (
    <article className="pb-10">
      {main ? (
        <Hero key={main.id} book={main} onOpen={() => setOpenId(main.id)} />
      ) : (
        <>
          <PageHeader title="Leyendo ahora" intro="No estás leyendo nada ahora mismo." />
          {pending.length === 0 && (
            <>
              <p className="mt-4 max-w-[48ch] text-[15px] leading-relaxed text-muted-foreground text-pretty">
                Cuando tengas libros pendientes en tu estantería, podrás empezarlos desde aquí.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link to="/estanteria/nuevo" state={{ fromShelf: true }} className={linkButton("primary")}>
                  <BookPlus /> Añadir libro
                </Link>
                <Link to="/estanteria" className={linkButton("secondary")}>
                  <LibraryBig /> Ir a mi estantería
                </Link>
              </div>
            </>
          )}
        </>
      )}

      {others.length > 0 && (
        <section aria-labelledby="tambien" className="mt-12 max-w-[920px]">
          <h2 id="tambien" className="text-[15px] font-semibold tracking-[-0.01em]">
            También estás leyendo
          </h2>
          <ul className="mt-3 grid gap-2">
            {others.map((b, i) => (
              <CompactRow
                key={b.id}
                book={b}
                first={i === 0}
                last={i === others.length - 1}
                onUp={() => move(b.id, -1)}
                onDown={() => move(b.id, 1)}
                onOpen={() => setOpenId(b.id)}
              />
            ))}
          </ul>
        </section>
      )}

      {pending.length > 0 && (
        <section aria-labelledby="empezar" className="mt-12 max-w-[920px]">
          <h2 id="empezar" className="text-[15px] font-semibold tracking-[-0.01em]">
            {main ? "¿Empiezas otro?" : "Empieza uno de tus pendientes"}
          </h2>
          <ul className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {pending.slice(0, 6).map((b) => (
              <li key={b.id} className="flex flex-col gap-2">
                <Cover book={b} className="w-full shadow-[0_8px_16px_-6px_rgb(0_0_0/0.35)]" />
                <PillButton variant="secondary" className="h-10 px-3 text-[13px]" onClick={() => setReading(b, { status: "leyendo" })}>
                  <BookOpen /> Empezar
                  <span className="sr-only"> «{b.title}»</span>
                </PillButton>
              </li>
            ))}
          </ul>
        </section>
      )}


      <ReadingDialog book={shelf.find((b) => b.id === openId) ?? null} categories={categories} onClose={() => setOpenId(null)} />
    </article>
  )
}

/**
 * El libro protagonista: cabecera a sangre teñida con su portada (como la página del libro).
 * En el móvil la portada va pequeña al lado del título para que el progreso y los botones queden arriba.
 */
function Hero({ book, onOpen }: { book: Book; onOpen: () => void }) {
  const { setReading } = useShelf()
  const r = readingOf(book)
  const pct = percentOf(r)

  return (
    <section className="relative -mx-5 -mt-20 overflow-hidden px-5 pt-20 pb-10 md:-mx-10 md:-mt-14 md:px-10 md:pt-14 md:pb-14 lg:-mx-14 lg:px-14">
      <CoverGlow src={book.photos[0]} className="opacity-70 dark:opacity-55" fade="to-background" softEdges />
      <div className="relative max-w-[1240px]">
        <PageHeader title="Leyendo ahora" />

        <div className="mt-8 grid items-start gap-x-12 gap-y-10 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid grid-cols-[88px_1fr] items-start gap-x-5 gap-y-6 sm:grid-cols-[180px_1fr] sm:gap-x-10">
          <button type="button" onClick={onOpen} className="rounded-[4px] outline-offset-4 sm:row-span-2" aria-label={`Ficha de lectura de ${book.title}`}>
            <Cover book={book} className="w-full shadow-[0_24px_50px_-14px_rgb(0_0_0/0.5),0_2px_6px_rgb(0_0_0/0.15)]" />
          </button>

          <div className="min-w-0 self-center sm:self-end">
            <h2 className="text-[clamp(22px,3.2vw,38px)] leading-[1.08] font-extrabold tracking-[-0.03em] text-balance">{book.title}</h2>
            <p className="mt-1.5 text-[15px] text-muted-foreground sm:text-[17px]">{book.author}</p>
            {r.startedAt && <p className="mt-2 hidden text-[13px] text-muted-foreground sm:block">Empezado el {dayMonth.format(new Date(r.startedAt))}</p>}
          </div>

          <div className="col-span-2 sm:col-span-1">
            {r.pages && pct !== null ? (
              <>
                <div className="flex items-end justify-between gap-4">
                  <p className="text-[14px] text-muted-foreground tabular-nums">
                    Página <span className="font-semibold text-foreground">{r.currentPage}</span> de {r.pages}
                  </p>
                  <p className="text-[clamp(32px,4vw,44px)] leading-none font-extrabold tracking-[-0.04em] tabular-nums">{pct} %</p>
                </div>
                <Bar pct={pct} className="mt-3 h-3" />
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <QuickAdd book={book} />
                  <PageField book={book} />
                </div>
              </>
            ) : (
              <button type="button" onClick={onOpen} className="w-fit text-[15px] font-medium text-primary hover:underline">
                Añade las páginas para ver tu progreso
              </button>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <PillButton variant="secondary" onClick={() => setReading(book, { status: "leido" })}>
                <CheckCheck /> Lo he terminado
              </PillButton>
              <PillButton variant="ghost" onClick={onOpen}>
                Ver ficha
              </PillButton>
            </div>
          </div>
        </div>
        <LatestNotes book={book} onOpen={onOpen} />
        </div>
      </div>
    </section>
  )
}

const linkButton = (variant: "primary" | "secondary") =>
  cn(
    "inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-medium transition-[background-color,transform] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 [&_svg]:size-4",
    variant === "primary" ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-foreground/[0.06] hover:bg-foreground/[0.1]",
  )

/**
 * Lo último que Angela ha apuntado de este libro (citas y notas), junto al progreso.
 * «Apuntar» abre la ficha, que en pantallas anchas trae el panel de notas y citas al lado.
 */
function LatestNotes({ book, onOpen }: { book: Book; onOpen: () => void }) {
  const notes = readingOf(book).notes ?? []
  const latest = notes.slice(0, 3)
  return (
    <aside aria-labelledby="ultimas-notas" className="rounded-[22px] bg-card/80 p-5 ring-1 ring-foreground/[0.07] backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 id="ultimas-notas" className="text-[15px] font-semibold tracking-[-0.01em]">
          Lo que has apuntado
        </h2>
        {notes.length > 0 && <span className="text-[13px] text-muted-foreground tabular-nums">{notes.length}</span>}
      </div>
      {latest.length === 0 ? (
        <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground text-pretty">Guarda las frases que te gusten y lo que piensas mientras lees. Aparecerán aquí.</p>
      ) : (
        <ul className="mt-3 grid gap-3">
          {latest.map((n) => (
            <li key={n.id} className="flex gap-2.5">
              {n.kind === "cita" ? <Quote className="mt-1 size-3.5 shrink-0 text-primary" /> : <NotebookPen className="mt-1 size-3.5 shrink-0 text-muted-foreground" />}
              <div className="min-w-0">
                <p className={cn("line-clamp-3 text-[14px] leading-relaxed wrap-anywhere", n.kind === "cita" && "font-heading italic")}>{n.kind === "cita" ? `«${n.text}»` : n.text}</p>
                {n.page && <p className="mt-0.5 text-[12px] text-muted-foreground">Pág. {n.page}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <PillButton variant="secondary" onClick={onOpen} className="mt-4 w-full">
        <NotebookPen /> {notes.length > 0 ? "Ver todo y apuntar" : "Apuntar una cita o nota"}
      </PillButton>
    </aside>
  )
}

type CompactRowProps = { book: Book; first: boolean; last: boolean; onUp: () => void; onDown: () => void; onOpen: () => void }

/** Otro libro en lectura: portada, barra con sus páginas y flechas para ordenarlo. Subir el primero lo pone como principal. */
function CompactRow({ book, first, last, onUp, onDown, onOpen }: CompactRowProps) {
  const r = readingOf(book)
  const pct = percentOf(r)
  const arrow =
    "grid size-9 place-items-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 ease-out hover:bg-foreground/[0.07] hover:text-foreground active:scale-95 disabled:pointer-events-none disabled:opacity-30 motion-reduce:active:scale-100 [&_svg]:size-[18px]"
  return (
    <li className="flex items-center gap-4 rounded-[18px] bg-card p-3 ring-1 ring-foreground/[0.07] sm:p-3.5">
      <button type="button" onClick={onOpen} className="shrink-0 rounded-[3px] outline-offset-4" aria-label={`Ficha de lectura de ${book.title}`}>
        <Cover book={book} className="w-11" />
      </button>
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
        <span className="block truncate text-[15px] font-semibold">{book.title}</span>
        {r.pages && pct !== null ? (
          <>
            <span className="mt-1.5 flex items-center gap-3">
              <Bar pct={pct} className="h-1.5 flex-1" />
              <span className="w-10 text-right text-[13px] font-semibold tabular-nums">{pct} %</span>
            </span>
            <span className="mt-1 block text-[13px] text-muted-foreground tabular-nums">
              Página <span className="font-medium text-foreground">{r.currentPage}</span> de {r.pages}
            </span>
          </>
        ) : (
          <span className="block text-[13px] text-muted-foreground">Sin páginas</span>
        )}
      </button>
      <div className="flex shrink-0 flex-col">
        <button type="button" onClick={onUp} className={arrow} aria-label={first ? `Leer «${book.title}» ahora (ponerlo arriba)` : `Subir «${book.title}»`} title={first ? "Ponerlo como principal" : "Subir"}>
          <ChevronUp />
        </button>
        <button type="button" onClick={onDown} disabled={last} className={arrow} aria-label={`Bajar «${book.title}»`} title="Bajar">
          <ChevronDown />
        </button>
      </div>
    </li>
  )
}

function QuickAdd({ book, only }: { book: Book; only?: number }) {
  const { setReading } = useShelf()
  const r = readingOf(book)
  return (
    <>
      {(only ? [only] : [10, 25]).map((n) => (
        <PillButton key={n} variant="secondary" className="h-10 px-4 tabular-nums" onClick={() => setReading(book, { currentPage: r.currentPage + n })}>
          +{n}
          <span className="sr-only"> páginas{only ? ` en «${book.title}»` : ""}</span>
        </PillButton>
      ))}
    </>
  )
}

/** Página exacta: muestra la actual y se guarda sola al salir del campo o al pulsar Intro. */
function PageField({ book }: { book: Book }) {
  const { setReading } = useShelf()
  const r = readingOf(book)
  const [page, setPage] = useState(String(r.currentPage))
  const [seen, setSeen] = useState(r.currentPage)
  if (seen !== r.currentPage) {
    setSeen(r.currentPage)
    setPage(String(r.currentPage))
  }
  function commit() {
    const n = Number(page)
    if (page.trim() && Number.isInteger(n) && n >= 0 && n !== r.currentPage) setReading(book, { currentPage: n })
    else setPage(String(r.currentPage))
  }
  return (
    <div className="flex items-center gap-1.5">
      <label htmlFor={`pag-${book.id}`} className="pl-2 text-[14px] text-muted-foreground">
        Voy por la página
      </label>
      <input
        id={`pag-${book.id}`}
        type="number"
        inputMode="numeric"
        enterKeyHint="done"
        min={0}
        max={r.pages ?? undefined}
        value={page}
        onChange={(e) => setPage(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="h-10 w-20 rounded-[10px] border border-input bg-background/80 px-3 text-[15px] tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
      />
    </div>
  )
}

function Bar({ pct, className }: { pct: number; className?: string }) {
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progreso de lectura" className={cn("overflow-hidden rounded-full bg-foreground/[0.12]", className)}>
      <div className="h-full rounded-full bg-primary transition-[width] duration-300 ease-(--ease-out) motion-reduce:transition-none" style={{ width: `${pct}%` }} />
    </div>
  )
}

function Cover({ book, className }: { book: Book; className?: string }) {
  return book.photos[0] ? (
    <img src={coverSrc(book.photos[0])} alt="" loading="lazy" decoding="async" className={cn("aspect-[2/3] rounded-[3px_6px_6px_3px] object-cover", className)} />
  ) : (
    <span className={cn("grid aspect-[2/3] place-items-center rounded-[3px_6px_6px_3px] bg-foreground/[0.08] p-1.5 text-center text-[10px] font-semibold", className)}>{book.title}</span>
  )
}
