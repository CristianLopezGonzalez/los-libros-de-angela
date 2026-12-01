import { Check, ChevronDown, Plus, Search } from "lucide-react"
import { DropdownMenu } from "radix-ui"
import { useState, type ReactNode } from "react"
import { useLocation, useNavigate } from "react-router-dom"

import { PageHeader } from "@/components/common/page-header"
import { PillButton } from "@/components/common/pill-button"
import { AddBookDialog } from "@/features/shelf/add-book-dialog"
import { ReadingDialog } from "@/features/shelf/reading-dialog"
import { EmptyMark, StatusMark } from "@/features/shelf/status-mark"
import { useShelf } from "@/features/shelf/use-shelf"
import { useCategories } from "@/lib/categories"
import { coverSrc } from "@/lib/covers"
import { useCatalogLoaded, type Book, type ReadingStatus } from "@/lib/data"
import { PageLoading } from "@/components/common/page-loading"
import { useReservationRules } from "@/lib/reservations"
import { cn } from "@/lib/utils"
import { READING_STATUS, readingOf } from "@/lib/reading"

type Filter = "todos" | ReadingStatus
type Sort = "recientes" | "titulo" | "autor"

const normalize = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
const collator = new Intl.Collator("es", { sensitivity: "base" })
const SORTS: Record<Sort, { label: string; compare: (a: Book, b: Book) => number }> = {
  recientes: { label: "Recientes", compare: (a, b) => (b.ownedAt ?? "").localeCompare(a.ownedAt ?? "") },
  titulo: { label: "Título", compare: (a, b) => collator.compare(a.title, b.title) },
  autor: { label: "Autor", compare: (a, b) => collator.compare(a.author, b.author) || collator.compare(a.title, b.title) },
}
const PLURAL: Record<ReadingStatus, string> = { pendiente: "Pendientes", leyendo: "Leyendo", leido: "Leídos", abandonado: "Abandonados" }

/** La estantería solo la ve Angela: a los demás se les explica. */
export function ShelfGate({ children }: { children: ReactNode }) {
  const { isAngela } = useReservationRules()
  const loaded = useCatalogLoaded()
  if (isAngela && !loaded) return <PageLoading label="Cargando tu estantería…" />
  if (isAngela) return <>{children}</>
  return (
    <article className="max-w-[760px] pb-10">
      <PageHeader title="Estantería" intro="Es el diario de lecturas de Angela: solo lo ve ella." />
    </article>
  )
}

/** Mi estantería: los libros sobre sus baldas, con su estado marcado y filtro por estado. */
export function ShelfPage({ adding = false }: { adding?: boolean }) {
  return (
    <ShelfGate>
      <Shelf adding={adding} />
    </ShelfGate>
  )
}

function Shelf({ adding }: { adding: boolean }) {
  const { shelf, addDirect } = useShelf()
  const categories = useCategories()
  const [filter, setFilter] = useState<Filter>("todos")
  const [sort, setSort] = useState<Sort>("recientes")
  const [query, setQuery] = useState("")
  const [openId, setOpenId] = useState<string | null>(null)
  const location = useLocation()
  const navigate = useNavigate()

  const open = shelf.find((b) => b.id === openId) ?? null
  const count = (s: ReadingStatus) => shelf.filter((b) => readingOf(b).status === s).length
  const q = normalize(query)
  const shown = shelf
    .filter((b) => filter === "todos" || readingOf(b).status === filter)
    .filter((b) => !q || normalize(`${b.title} ${b.author}`).includes(q))
    .sort(SORTS[sort].compare)

  const closeAdd = () => (location.state?.fromShelf ? navigate(-1) : navigate("/estanteria", { replace: true }))

  return (
    <article className="pb-10">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <PageHeader title="Mi estantería" intro={shelf.length ? `${shelf.length} ${shelf.length === 1 ? "libro" : "libros"}` : undefined} />
        <PillButton className="h-11 px-5 text-[15px]" onClick={() => navigate("/estanteria/nuevo", { state: { fromShelf: true } })}>
          <Plus /> Añadir libro
        </PillButton>
      </div>

      {shelf.length === 0 ? (
        <div className="mt-10 rounded-[20px] border border-dashed border-border px-6 py-12 text-center">
          <h2 className="text-[18px] font-semibold tracking-[-0.01em]">Tu estantería está vacía</h2>
          <p className="mx-auto mt-2 max-w-[48ch] text-[15px] leading-relaxed text-muted-foreground text-pretty">
            Cuando tengas un libro de tus deseos, pulsa «Ya lo tengo» en su página. También puedes añadir aquí los que ya tenías.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <label className="relative min-w-[200px] flex-1 sm:max-w-[320px]">
              <span className="sr-only">Buscar por título o autor</span>
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por título o autor"
                className="h-10 w-full rounded-full border border-input bg-card pr-4 pl-10 text-[14px] outline-none transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
              />
            </label>
            <StatusFilter value={filter} onChange={setFilter} total={shelf.length} count={count} />
            <PillMenu
              label="Ordenar"
              value={sort}
              onChange={setSort}
              options={(Object.keys(SORTS) as Sort[]).map((k) => ({ value: k, label: SORTS[k].label }))}
            />
          </div>
          {shown.length === 0 ? (
            <p className="mt-8 text-[15px] text-muted-foreground">
              {q ? `Ningún libro coincide con «${query.trim()}».` : `Ningún libro en «${PLURAL[filter as ReadingStatus]}» ahora mismo.`}
            </p>
          ) : (
            <ul className="mt-10 grid grid-cols-3 gap-y-12 overflow-x-clip sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6" aria-label="Libros de la estantería">
              {shown.map((book) => (
                <ShelfItem key={book.id} book={book} onOpen={() => setOpenId(book.id)} />
              ))}
            </ul>
          )}
        </>
      )}


      <ReadingDialog book={open} categories={categories} onClose={() => setOpenId(null)} />
      <AddBookDialog open={adding} session={location.key} onClose={closeAdd} onSave={addDirect} />
    </article>
  )
}

const LEGEND: { value: Filter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "leyendo", label: "Leyendo" },
  { value: "pendiente", label: "Pendientes" },
  { value: "leido", label: "Leídos" },
  { value: "abandonado", label: "Abandonados" },
]

type LegendProps = { value: Filter; onChange: (f: Filter) => void; total: number; count: (s: ReadingStatus) => number }

const markFor = (f: Filter) => (f === "todos" ? null : f === "pendiente" ? <EmptyMark /> : <StatusMark status={f} size="sm" />)

/** Filtro por estado. Cada opción lleva su marca (así sigue siendo la leyenda de las portadas) y cuántos libros hay. */
function StatusFilter({ value, onChange, total, count }: LegendProps) {
  return (
    <PillMenu
      label="Estado"
      value={value}
      onChange={onChange}
      highlighted={value !== "todos"}
      options={LEGEND.map((item) => ({ value: item.value, label: item.label, icon: markFor(item.value), count: item.value === "todos" ? total : count(item.value) }))}
    />
  )
}

type MenuOption<T extends string> = { value: T; label: string; icon?: ReactNode; count?: number }
type PillMenuProps<T extends string> = { label: string; value: T; options: MenuOption<T>[]; onChange: (v: T) => void; highlighted?: boolean }

/** Desplegable en forma de pastilla («Estado: Leídos 3 ▾»): se abre con clic o teclado y se elige con las flechas. */
function PillMenu<T extends string>({ label, value, options, onChange, highlighted = false }: PillMenuProps<T>) {
  const current = options.find((o) => o.value === value) ?? options[0]
  const hasIcons = options.some((o) => o.icon)
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`${label}: ${current.label}`}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-full border border-input bg-card pr-3 pl-4 text-[14px] outline-none transition-[border-color,box-shadow] duration-150 ease-out hover:border-foreground/25 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 data-[state=open]:border-ring",
          highlighted && "border-foreground/30",
        )}
      >
        <span className="text-muted-foreground">{label}</span>
        {current.icon}
        <span className="font-medium">{current.label}</span>
        {current.count !== undefined && <span className="text-muted-foreground tabular-nums">{current.count}</span>}
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 min-w-[200px] origin-(--radix-dropdown-menu-content-transform-origin) rounded-[16px] border border-foreground/[0.08] bg-popover p-1.5 text-popover-foreground shadow-[0_12px_32px_-8px_rgb(0_0_0/0.3)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:animate-none"
        >
          <DropdownMenu.RadioGroup value={value} onValueChange={(v) => onChange(v as T)}>
            {options.map((o) => (
              <DropdownMenu.RadioItem
                key={o.value}
                value={o.value}
                className="flex h-10 cursor-pointer items-center gap-2.5 rounded-[10px] px-3 text-[14px] outline-none select-none data-[highlighted]:bg-foreground/[0.06] data-[state=checked]:font-medium"
              >
                {hasIcons && <span className="grid w-4 place-items-center">{o.icon}</span>}
                <span className="flex-1">{o.label}</span>
                {o.count !== undefined && <span className="text-muted-foreground tabular-nums">{o.count}</span>}
                <span className="grid w-4 place-items-center">
                  <DropdownMenu.ItemIndicator>
                    <Check className="size-4 text-primary" />
                  </DropdownMenu.ItemIndicator>
                </span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/** Un libro de pie sobre la balda. El estado se nota sin depender del color: barra si lo lee, ✓ si lo leyó, apagado si lo dejó. */
function ShelfItem({ book, onOpen }: { book: Book; onOpen: () => void }) {
  const r = readingOf(book)
  return (
    <li className="relative flex flex-col justify-end pb-3.5">
      <button type="button" onClick={onOpen} title={`${book.title} · ${READING_STATUS[r.status]}`} className="group relative z-[1] mx-auto block w-[78%] outline-offset-4">
        <span className="sr-only">
          {book.title}, de {book.author}. {READING_STATUS[r.status]}
        </span>
        <span
          className={cn(
            "relative block transition-transform duration-200 ease-(--ease-out) group-hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",
            r.status === "abandonado" && "opacity-45 grayscale",
          )}
        >
          {book.photos[0] ? (
            <img src={coverSrc(book.photos[0])} alt="" loading="lazy" className="aspect-[2/3] w-full rounded-[3px_6px_6px_3px] object-cover shadow-[0_10px_18px_-6px_rgb(0_0_0/0.35)]" />
          ) : (
            <span className="grid aspect-[2/3] w-full place-items-center rounded-[3px_6px_6px_3px] bg-foreground/[0.08] p-2 text-center text-[12px] font-semibold">{book.title}</span>
          )}
          <StatusMark status={r.status} className="absolute -top-2 -right-2" />
          {r.status === "leyendo" && r.pages && (
            <span aria-hidden="true" className="absolute inset-x-1.5 bottom-1.5 h-1.5 overflow-hidden rounded-full bg-black/40 backdrop-blur-sm">
              <span className="block h-full rounded-full bg-white" style={{ width: `${Math.round((r.currentPage / r.pages) * 100)}%` }} />
            </span>
          )}
        </span>
      </button>
      {/* La balda: llega hasta el borde derecho (se recorta en la lista), así cada fila tiene su tabla entera. */}
      <span
        aria-hidden="true"
        className="absolute bottom-0 left-0 -right-[100vw] h-3.5 rounded-l-[2px] border-t border-[oklch(0.95_0.02_75)] bg-[linear-gradient(to_bottom,oklch(0.86_0.035_70),oklch(0.8_0.04_65))] shadow-[0_10px_14px_-8px_rgb(0_0_0/0.35)] dark:border-[oklch(0.42_0.02_60)] dark:bg-[linear-gradient(to_bottom,oklch(0.34_0.02_60),oklch(0.29_0.02_55))]"
      />
    </li>
  )
}
