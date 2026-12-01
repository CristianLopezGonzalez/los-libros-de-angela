import { Pencil, Star, Target } from "lucide-react"
import { useState, type FormEvent } from "react"

import { PageHeader } from "@/components/common/page-header"
import { ReadingDialog } from "@/features/shelf/reading-dialog"
import { ShelfGate } from "@/features/shelf/shelf-page"
import { EmptyMark, StatusMark } from "@/features/shelf/status-mark"
import { STATUS_FILL } from "@/lib/reading"
import { useShelf } from "@/features/shelf/use-shelf"
import { useCategories } from "@/lib/categories"
import { coverSrc } from "@/lib/covers"
import { READING_STATUS, readingOf, useReadingGoals, type ReadingStatus } from "@/lib/data"
import { MONTHS } from "@/lib/dates"
import { cn } from "@/lib/utils"
import { PillButton } from "@/components/common/pill-button"

const fmt = new Intl.NumberFormat("es-ES")
const dayMonth = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long" })
const SHORT = MONTHS.map((m) => m.slice(0, 3))

/** Estadísticas de lectura: el año contado en una frase, por meses y en portadas. */
export function StatsPage() {
  return (
    <ShelfGate>
      <Stats />
    </ShelfGate>
  )
}

function Stats() {
  const { shelf } = useShelf()
  const categories = useCategories()
  const [openId, setOpenId] = useState<string | null>(null)
  const [{ year, month }] = useState(() => ({ year: new Date().getFullYear(), month: new Date().getMonth() }))

  const items = shelf.map((b) => ({ book: b, r: readingOf(b) }))
  const readThisYear = items
    .filter(({ r }) => r.status === "leido" && r.finishedAt && new Date(r.finishedAt).getFullYear() === year)
    .sort((a, b) => (a.r.finishedAt ?? "").localeCompare(b.r.finishedAt ?? ""))
  const pagesThisYear = readThisYear.reduce((sum, { r }) => sum + (r.pages ?? 0), 0)
  const count = (s: ReadingStatus) => items.filter(({ r }) => r.status === s).length

  // Libros y páginas terminados en cada mes del año.
  const byMonth = MONTHS.map((_, m) => {
    const done = readThisYear.filter(({ r }) => new Date(r.finishedAt!).getMonth() === m)
    return { books: done.length, pages: done.reduce((s, { r }) => s + (r.pages ?? 0), 0) }
  })
  const maxBooks = Math.max(1, ...byMonth.map((m) => m.books))

  const reading = count("leyendo")
  const pending = count("pendiente")
  const books = readThisYear.length

  return (
    <article className="max-w-[1000px] pb-10">
      <PageHeader title="Estadísticas" />

      {/* El año en una frase */}
      <p className="mt-8 max-w-[24ch] font-heading text-[clamp(26px,3.6vw,44px)] leading-[1.12] font-bold tracking-[-0.03em] text-balance">
        En {year} has leído <span className="text-primary">{books} {books === 1 ? "libro" : "libros"}</span>
        {pagesThisYear > 0 && (
          <>
            {" "}
            y <span className="text-primary">{fmt.format(pagesThisYear)} páginas</span>
          </>
        )}
        .
      </p>
      <p className="mt-3 text-[16px] text-muted-foreground">
        {reading > 0 ? `Ahora estás con ${reading} ${reading === 1 ? "libro" : "libros"}` : "Ahora no estás leyendo ninguno"}
        {pending > 0 ? ` y ${pending} ${pending === 1 ? "te espera" : "te esperan"} en la balda.` : "."}
      </p>

      <ReadingGoal year={year} done={books} />

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        {/* Libros terminados por mes */}
        <section aria-labelledby="por-mes" className="rounded-[22px] bg-card p-5 ring-1 ring-foreground/[0.07] sm:p-6">
          <h2 id="por-mes" className="text-[16px] font-semibold tracking-[-0.01em]">
            Libros terminados por mes
          </h2>
          <div className="mt-6 grid h-[180px] grid-cols-12 items-end gap-1.5 border-b border-foreground/15 sm:gap-2.5" aria-hidden="true">
            {byMonth.map((m, i) => (
              <div key={MONTHS[i]} className="group relative flex h-full flex-col items-center justify-end">
                {m.books > 0 && <span className="mb-1 text-[12px] font-semibold tabular-nums">{m.books}</span>}
                <div
                  className={cn("w-full max-w-[28px] rounded-t-[4px] bg-primary transition-opacity duration-150 group-hover:opacity-80", m.books === 0 && "hidden")}
                  style={{ height: `${(m.books / maxBooks) * 82}%` }}
                />
                {m.books > 0 && (
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 rounded-[8px] bg-foreground px-2.5 py-1.5 text-[12px] whitespace-nowrap text-background opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
                    {MONTHS[i]}: {m.books} {m.books === 1 ? "libro" : "libros"} · {fmt.format(m.pages)} págs.
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-12 gap-1.5 sm:gap-2.5" aria-hidden="true">
            {SHORT.map((m, i) => (
              <span key={m} className={cn("text-center text-[11px] text-muted-foreground first-letter:uppercase", i === month && "font-semibold text-foreground")}>
                {m}
              </span>
            ))}
          </div>
          {/* La misma información como tabla para lectores de pantalla */}
          <table className="sr-only">
            <caption>Libros terminados por mes en {year}</caption>
            <thead>
              <tr>
                <th>Mes</th>
                <th>Libros</th>
                <th>Páginas</th>
              </tr>
            </thead>
            <tbody>
              {byMonth.map((m, i) => (
                <tr key={MONTHS[i]}>
                  <td>{MONTHS[i]}</td>
                  <td>{m.books}</td>
                  <td>{m.pages}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Estantería por estado, con las mismas marcas que en las baldas */}
        <section aria-labelledby="por-estado" className="rounded-[22px] bg-card p-5 ring-1 ring-foreground/[0.07] sm:p-6">
          <h2 id="por-estado" className="text-[16px] font-semibold tracking-[-0.01em]">
            Tu estantería
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {shelf.length} {shelf.length === 1 ? "libro" : "libros"}
          </p>
          <ul className="mt-5 grid gap-4">
            {(["leyendo", "pendiente", "leido", "abandonado"] as ReadingStatus[]).map((s) => {
              const n = count(s)
              const pct = shelf.length ? Math.round((n / shelf.length) * 100) : 0
              return (
                <li key={s} className="grid grid-cols-[18px_96px_1fr_auto] items-center gap-2.5">
                  {s === "pendiente" ? <EmptyMark /> : <StatusMark status={s} size="sm" />}
                  <span className="text-[14px]">{READING_STATUS[s]}</span>
                  <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-foreground/[0.1]">
                    <span className={cn("block h-full rounded-full", STATUS_FILL[s])} style={{ width: `${pct}%` }} />
                  </span>
                  <span className="w-7 text-right text-[14px] font-semibold tabular-nums">{n}</span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      {/* Tu año en portadas */}
      <section aria-labelledby="portadas" className="mt-5 rounded-[22px] bg-card p-5 ring-1 ring-foreground/[0.07] sm:p-6">
        <h2 id="portadas" className="text-[16px] font-semibold tracking-[-0.01em]">
          Tu {year} en portadas
        </h2>
        {readThisYear.length === 0 ? (
          <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground text-pretty">Cuando termines un libro, su portada aparecerá aquí, en el orden en que los fuiste leyendo.</p>
        ) : (
          <ol className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
            {readThisYear.map(({ book, r }) => (
              <li key={book.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(book.id)}
                  title={`${book.title} · terminado el ${r.finishedAt ? dayMonth.format(new Date(r.finishedAt)) : ""}`}
                  className="group block w-full rounded-[4px] outline-offset-4"
                >
                  {book.photos[0] ? (
                    <img
                      src={coverSrc(book.photos[0])}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="aspect-[2/3] w-full rounded-[3px_6px_6px_3px] object-cover shadow-[0_8px_16px_-6px_rgb(0_0_0/0.35)] transition-transform duration-200 ease-(--ease-out) group-hover:-translate-y-1 motion-reduce:transition-none"
                    />
                  ) : (
                    <span className="grid aspect-[2/3] w-full place-items-center rounded-[3px_6px_6px_3px] bg-foreground/[0.08] p-1.5 text-center text-[10px] font-semibold">{book.title}</span>
                  )}
                  <span className="mt-1.5 block text-center text-[11px] text-muted-foreground">{r.finishedAt && dayMonth.format(new Date(r.finishedAt))}</span>
                  {r.rating ? (
                    <span className="mt-1 flex justify-center gap-px" aria-label={`${r.rating} de 5 estrellas`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} aria-hidden="true" className={cn("size-2.5", n <= r.rating! ? "fill-amber-400 text-amber-400" : "text-foreground/20")} />
                      ))}
                    </span>
                  ) : null}
                  <span className="sr-only">{book.title}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>


      <ReadingDialog book={shelf.find((b) => b.id === openId) ?? null} categories={categories} onClose={() => setOpenId(null)} />
    </article>
  )
}

/**
 * Reto de lectura del año: cuántos libros quiere leer Angela y cómo va respecto al ritmo
 * (lo que llevaría hoy si leyera al mismo paso todo el año).
 */
function ReadingGoal({ year, done }: { year: number; done: number }) {
  const [goals, setGoals] = useReadingGoals()
  const goal = goals[year] ?? null
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(goal ? String(goal) : "")
  const [today] = useState(() => new Date())

  function save(e: FormEvent) {
    e.preventDefault()
    const n = Number(value)
    if (!Number.isInteger(n) || n < 1 || n > 1000) return
    setGoals({ ...goals, [year]: n })
    setEditing(false)
  }

  const form = (
    <form onSubmit={save} className="mt-4 flex flex-wrap items-center gap-2">
      <label htmlFor="reto-libros" className="text-[15px]">
        Quiero leer
      </label>
      <input
        id="reto-libros"
        type="number"
        inputMode="numeric"
        min={1}
        max={1000}
        required
        // eslint-disable-next-line jsx-a11y/no-autofocus -- se abre al pulsar «Cambiar»
        autoFocus={editing}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="24"
        className="h-10 w-20 rounded-[10px] border border-input bg-background px-2.5 text-center text-[15px] font-semibold tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
      />
      <span className="text-[15px]">libros en {year}</span>
      <PillButton type="submit" className="ml-1">
        Guardar reto
      </PillButton>
      {editing && (
        <PillButton variant="ghost" onClick={() => setEditing(false)}>
          Cancelar
        </PillButton>
      )}
    </form>
  )

  if (!goal || editing)
    return (
      <section aria-labelledby="reto" className="mt-10 rounded-[22px] bg-card p-5 ring-1 ring-foreground/[0.07] sm:p-6">
        <h2 id="reto" className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
          <Target className="size-[18px] text-primary" /> Reto de lectura {year}
        </h2>
        {!editing && <p className="mt-1 text-[14px] text-muted-foreground">Ponte una meta para el año y aquí verás si vas a buen ritmo.</p>}
        {form}
      </section>
    )

  // Ritmo: la parte del año que ha pasado × la meta.
  const start = new Date(year, 0, 1).getTime()
  const end = new Date(year + 1, 0, 1).getTime()
  const expected = Math.floor(((today.getTime() - start) / (end - start)) * goal)
  const diff = done - expected
  const pct = Math.min(100, Math.round((done / goal) * 100))
  const pace =
    done >= goal
      ? "¡Reto cumplido! Todo lo que leas ahora es extra."
      : diff > 0
        ? `Vas ${diff} ${diff === 1 ? "libro" : "libros"} por delante del ritmo.`
        : diff === 0
          ? "Vas justo al ritmo."
          : `Para ir al ritmo llevarías ${expected}. Te quedan ${goal - done} para cumplirlo, ¡aún hay tiempo!`

  return (
    <section aria-labelledby="reto" className="mt-10 rounded-[22px] bg-card p-5 ring-1 ring-foreground/[0.07] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 id="reto" className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
          <Target className="size-[18px] text-primary" /> Reto de lectura {year}
        </h2>
        <PillButton
          variant="ghost"
          className="-mt-1.5 -mr-2 h-9 px-3 text-[13px]"
          onClick={() => {
            setValue(String(goal))
            setEditing(true)
          }}
        >
          <Pencil /> Cambiar
        </PillButton>
      </div>
      <p className="mt-3 flex items-baseline gap-2 tabular-nums">
        <span className="text-[clamp(30px,4vw,40px)] leading-none font-extrabold tracking-[-0.04em]">{done}</span>
        <span className="text-[16px] text-muted-foreground">de {goal} libros</span>
      </p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={done}
        aria-label={`Reto de lectura: ${done} de ${goal} libros`}
        className="relative mt-4 h-3 overflow-hidden rounded-full bg-foreground/[0.12]"
      >
        <div className={cn("h-full rounded-full transition-[width] duration-500 ease-(--ease-out) motion-reduce:transition-none", done >= goal ? "bg-emerald-600" : "bg-primary")} style={{ width: `${pct}%` }} />
        {/* Marca de dónde debería ir hoy para cumplirlo */}
        {done < goal && <span aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-foreground/60" style={{ left: `${Math.min(100, (expected / goal) * 100)}%` }} />}
      </div>
      <p className="mt-3 text-[14px] text-muted-foreground">{pace}</p>
    </section>
  )
}
