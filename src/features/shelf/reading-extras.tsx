import { Pencil, Quote, StickyNote, Star, Trash2 } from "lucide-react"
import { useId, useState, type FormEvent, type KeyboardEvent } from "react"
import { toast } from "sonner"

import { PillButton } from "@/components/common/pill-button"
import { iconButton } from "@/features/admin/styles"
import { useShelf } from "@/features/shelf/use-shelf"
import { readingOf, type Book, type ReadingNote } from "@/lib/data"
import { newId } from "@/lib/local-store"
import { cn } from "@/lib/utils"

const noteDate = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" })
const RATING_WORDS = ["", "No me gustó", "Regular", "Bien", "Muy bueno", "Imprescindible"]

/** Valoración (estrellas) y reseña. Se muestra cuando el libro está leído o abandonado. */
export function RatingReview({ book }: { book: Book }) {
  const { setReading } = useShelf()
  const r = readingOf(book)
  const rating = r.rating ?? 0
  const [hover, setHover] = useState(0)
  const [review, setReview] = useState(r.review ?? "")
  const shown = hover || rating

  const commitReview = () => {
    const clean = review.trim() || null
    if (clean !== (r.review ?? null)) {
      setReading(book, { review: clean })
      toast.success(clean ? "Reseña guardada" : "Reseña borrada")
    }
  }

  return (
    <div className="grid gap-3">
      <span className="text-[13px] font-semibold text-muted-foreground">Tu valoración</span>
      <div className="flex items-center gap-3">
        <div role="radiogroup" aria-label="Valoración" className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
              onMouseEnter={() => setHover(n)}
              // Pulsar la estrella marcada la quita.
              onClick={() => setReading(book, { rating: rating === n ? null : n })}
              className="grid size-9 place-items-center rounded-full transition-transform duration-150 ease-out active:scale-90 motion-reduce:active:scale-100"
            >
              <Star className={cn("size-6 transition-colors duration-150", n <= shown ? "fill-amber-400 text-amber-400" : "text-foreground/25")} />
            </button>
          ))}
        </div>
        <span className="text-[14px] text-muted-foreground">{RATING_WORDS[shown]}</span>
      </div>
      <label className="sr-only" htmlFor={`review-${book.id}`}>
        Reseña
      </label>
      <textarea
        id={`review-${book.id}`}
        rows={3}
        value={review}
        onChange={(e) => setReview(e.target.value)}
        onBlur={commitReview}
        placeholder="¿Qué te ha parecido? Unas líneas para acordarte."
        className="min-h-24 w-full resize-y rounded-[12px] border border-input bg-background px-3.5 py-2.5 text-[15px] leading-relaxed outline-none transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
      />
    </div>
  )
}

type Kind = ReadingNote["kind"]
type Sort = "recientes" | "pagina"

const KIND = {
  cita: {
    title: "Citas",
    Icon: Quote,
    empty: "Aún no hay citas. Guarda aquí las frases del libro que no quieres olvidar.",
    placeholder: "Copia la frase que quieres guardar…",
    label: "Texto de la cita",
    deleted: "Cita borrada",
    edited: "Cita cambiada",
  },
  nota: {
    title: "Notas",
    Icon: StickyNote,
    empty: "Aún no hay notas. Apunta lo que piensas mientras lees: teorías, dudas, lo que te ha removido.",
    placeholder: "Lo que piensas en este punto del libro…",
    label: "Tu nota",
    deleted: "Nota borrada",
    edited: "Nota cambiada",
  },
} satisfies Record<Kind, unknown>

const KINDS: Kind[] = ["cita", "nota"]

/** Los avisos de este panel salen abajo para no tapar su cabecera. */
const TOAST_POSITION = "bottom-center" as const

/** Botones pequeños de cada entrada: apagados con ratón (aparecen al pasar por encima), siempre visibles en pantallas táctiles. */
const entryAction = cn(iconButton, "shrink-0 [@media(hover:hover)]:opacity-50 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:opacity-100")

const textareaClass =
  "w-full resize-y rounded-[12px] border border-input bg-background px-3.5 py-2.5 text-[15px] leading-relaxed wrap-anywhere outline-none transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"
const pageInputClass =
  "h-9 w-20 rounded-[10px] border border-input bg-background px-2.5 text-center text-[14px] tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20"

/** Ctrl+Enter (o Cmd+Enter) guarda el formulario desde el campo de texto. */
const submitOnCtrlEnter = (e: KeyboardEvent<HTMLTextAreaElement>) => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    e.currentTarget.form?.requestSubmit()
  }
}

const parsePage = (value: string) => {
  const n = Number(value)
  return value.trim() && Number.isInteger(n) && n > 0 ? n : null
}

/* Borradores: lo escrito sin guardar sobrevive a cambiar de pestaña, cerrar el panel o recargar (solo en esta sesión). */
/** `page: null` = sin tocar: se usa la página por la que va. */
type Draft = { text: string; page: string | null }
const draftKey = (bookId: string, kind: Kind) => `libros-nota-borrador:${bookId}:${kind}`
function readDraft(bookId: string, kind: Kind): Draft | null {
  try {
    const raw = sessionStorage.getItem(draftKey(bookId, kind))
    return raw ? (JSON.parse(raw) as Draft) : null
  } catch {
    return null
  }
}
function writeDraft(bookId: string, kind: Kind, draft: Draft | null) {
  try {
    if (draft && draft.text.trim()) sessionStorage.setItem(draftKey(bookId, kind), JSON.stringify(draft))
    else sessionStorage.removeItem(draftKey(bookId, kind))
  } catch {
    // Sin almacenamiento: el borrador solo se pierde, no pasa nada más.
  }
}

/**
 * Notas y citas de un libro en dos pestañas (no es lo mismo una frase del libro que lo que piensa Angela).
 * Cada pestaña tiene su campo para añadir y su lista; cada entrada larga se abre al pulsarla y se puede editar.
 */
export function NotesPanel({ book, className }: { book: Book; className?: string }) {
  const id = useId()
  const notes = readingOf(book).notes ?? []
  const [tab, setTab] = useState<Kind>("cita")

  // Flechas izquierda/derecha para cambiar de pestaña (patrón de pestañas accesible).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    const next = tab === "cita" ? "nota" : "cita"
    setTab(next)
    document.getElementById(`${id}-tab-${next}`)?.focus()
  }

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div role="tablist" aria-label="Notas y citas" onKeyDown={onKeyDown} className="flex shrink-0 gap-1 border-b border-border px-6">
        {KINDS.map((k) => {
          const { title, Icon } = KIND[k]
          const count = notes.filter((n) => n.kind === k).length
          const selected = tab === k
          return (
            <button
              key={k}
              id={`${id}-tab-${k}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${id}-panel-${k}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(k)}
              className={cn(
                "relative -mb-px flex h-12 items-center gap-2 border-b-2 px-3 text-[15px] font-semibold transition-colors duration-150 ease-out",
                selected ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" /> {title}
              {count > 0 && <span className="text-[13px] font-medium text-muted-foreground tabular-nums">{count}</span>}
            </button>
          )
        })}
      </div>
      <div id={`${id}-panel-${tab}`} role="tabpanel" aria-labelledby={`${id}-tab-${tab}`} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-6 py-5">
        <NotesTab key={tab} book={book} kind={tab} />
      </div>
    </div>
  )
}

function NotesTab({ book, kind }: { book: Book; kind: Kind }) {
  const id = useId()
  const { setReading } = useShelf()
  const r = readingOf(book)
  const all = r.notes ?? []
  const k = KIND[kind]
  // Si está leyendo, la página por la que va ya viene puesta (se puede cambiar o borrar).
  const suggestedPage = r.status === "leyendo" && r.currentPage > 0 ? String(r.currentPage) : ""
  const [draft, setDraft] = useState<Draft>(() => readDraft(book.id, kind) ?? { text: "", page: null })
  const [openId, setOpenId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>("recientes")
  const [justAdded, setJustAdded] = useState<string | null>(null)

  const items = all.filter((n) => n.kind === kind)
  if (sort === "pagina") items.sort((a, b) => (a.page ?? Infinity) - (b.page ?? Infinity) || a.createdAt.localeCompare(b.createdAt))

  function updateDraft(next: Draft) {
    setDraft(next)
    writeDraft(book.id, kind, next)
  }

  function add(e: FormEvent) {
    e.preventDefault()
    const clean = draft.text.trim()
    if (!clean) return document.getElementById(`${id}-text`)?.focus()
    const note: ReadingNote = { id: newId(), kind, text: clean, page: parsePage(draft.page ?? suggestedPage), createdAt: new Date().toISOString() }
    setReading(book, { notes: [note, ...all] })
    updateDraft({ text: "", page: null })
    // En vez de un aviso, la entrada nueva se resalta un momento en la lista.
    setJustAdded(note.id)
  }

  function save(note: ReadingNote, text: string, page: number | null) {
    const before = all
    setReading(book, { notes: all.map((x) => (x.id === note.id ? { ...x, text, page } : x)) })
    setEditingId(null)
    toast(k.edited, { position: TOAST_POSITION, action: { label: "Deshacer", onClick: () => setReading(book, { notes: before }) } })
  }

  function remove(note: ReadingNote) {
    const before = all
    setReading(book, { notes: all.filter((x) => x.id !== note.id) })
    toast(k.deleted, { position: TOAST_POSITION, action: { label: "Deshacer", onClick: () => setReading(book, { notes: before }) } })
  }

  return (
    <div className="grid gap-5">
      <form onSubmit={add} className="grid gap-2">
        <label htmlFor={`${id}-text`} className="sr-only">
          {k.label}
        </label>
        <textarea
          id={`${id}-text`}
          rows={3}
          value={draft.text}
          onChange={(e) => updateDraft({ ...draft, text: e.target.value })}
          onKeyDown={submitOnCtrlEnter}
          placeholder={k.placeholder}
          className={cn(textareaClass, "min-h-24")}
        />
        <div className="flex items-center gap-2">
          <label htmlFor={`${id}-page`} className="text-[14px] text-muted-foreground">
            Página
          </label>
          <input
            id={`${id}-page`}
            type="number"
            inputMode="numeric"
            min={1}
            value={draft.page ?? suggestedPage}
            onChange={(e) => updateDraft({ ...draft, page: e.target.value })}
            placeholder="—"
            className={pageInputClass}
          />
          <span className="ml-auto hidden text-[12px] text-muted-foreground [@media(hover:hover)]:inline">Ctrl + Enter</span>
          <PillButton type="submit" className="h-9 px-4 text-[13px] [@media(hover:none)]:ml-auto">
            Guardar
          </PillButton>
        </div>
      </form>

      {items.length === 0 ? (
        <p className="py-6 text-center text-[14px] leading-relaxed text-muted-foreground text-pretty">{k.empty}</p>
      ) : (
        <div className="grid gap-2">
          {items.length > 1 && <SortSwitch name={`${id}-sort`} value={sort} onChange={setSort} />}
          <ul className="grid gap-1">
            {items.map((n) =>
              editingId === n.id ? (
                <li key={n.id}>
                  <EditEntry note={n} onSave={(text, page) => save(n, text, page)} onCancel={() => setEditingId(null)} />
                </li>
              ) : (
                <Entry
                  key={n.id}
                  note={n}
                  open={openId === n.id}
                  highlight={justAdded === n.id}
                  onToggle={() => setOpenId(openId === n.id ? null : n.id)}
                  onEdit={() => setEditingId(n.id)}
                  onRemove={() => remove(n)}
                />
              ),
            )}
          </ul>
        </div>
      )}
    </div>
  )
}

/** Orden de la lista: lo último que apuntó o el orden del libro. */
function SortSwitch({ name, value, onChange }: { name: string; value: Sort; onChange: (s: Sort) => void }) {
  const options: { value: Sort; label: string }[] = [
    { value: "recientes", label: "Recientes" },
    { value: "pagina", label: "Por página" },
  ]
  return (
    <fieldset className="flex items-center gap-1 justify-self-end text-[13px]">
      <legend className="sr-only">Ordenar</legend>
      {options.map((o) => (
        <label key={o.value} className="cursor-pointer">
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only" />
          <span className="block rounded-full px-3 py-1 font-medium text-muted-foreground transition-colors duration-150 ease-out peer-checked:bg-foreground/[0.08] peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring hover:text-foreground">
            {o.label}
          </span>
        </label>
      ))}
    </fieldset>
  )
}

type EntryProps = { note: ReadingNote; open: boolean; highlight: boolean; onToggle: () => void; onEdit: () => void; onRemove: () => void }

function Entry({ note: n, open, highlight, onToggle, onEdit, onRemove }: EntryProps) {
  const isQuote = n.kind === "cita"
  return (
    <li className={cn("group flex items-start gap-1 rounded-[14px] transition-colors duration-150 hover:bg-foreground/[0.04]", highlight && "animate-[note-in_1.6s_var(--ease-out)] motion-reduce:animate-none")}>
      {/* Pulsar la entrada la abre entera (o la vuelve a recoger). */}
      <button type="button" aria-expanded={open} onClick={onToggle} className="min-w-0 flex-1 rounded-[14px] py-2.5 pl-3 text-left outline-offset-2">
        <div className={cn("min-w-0", isQuote && "border-l-2 border-primary/50 pl-3")}>
          <p className={cn("pr-1 text-[15px] leading-relaxed whitespace-pre-line wrap-anywhere", isQuote && "font-heading italic", !open && "line-clamp-3")}>
            {isQuote ? `«${n.text}»` : n.text}
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {n.page ? `Pág. ${n.page} · ` : ""}
            {noteDate.format(new Date(n.createdAt))}
          </p>
        </div>
      </button>
      <div className="mt-1.5 mr-1 flex shrink-0">
        <button type="button" onClick={onEdit} className={entryAction} aria-label={`Editar ${n.kind}`}>
          <Pencil />
        </button>
        <button type="button" onClick={onRemove} className={entryAction} aria-label={`Borrar ${n.kind}`}>
          <Trash2 />
        </button>
      </div>
    </li>
  )
}

function EditEntry({ note, onSave, onCancel }: { note: ReadingNote; onSave: (text: string, page: number | null) => void; onCancel: () => void }) {
  const id = useId()
  const [text, setText] = useState(note.text)
  const [page, setPage] = useState(note.page ? String(note.page) : "")

  function submit(e: FormEvent) {
    e.preventDefault()
    const clean = text.trim()
    if (!clean) return document.getElementById(`${id}-text`)?.focus()
    onSave(clean, parsePage(page))
  }

  return (
    <form
      onSubmit={submit}
      // Escape cancela la edición; el diálogo sabe que no debe cerrarse por `data-editing-note`.
      data-editing-note=""
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
      className="grid gap-2 rounded-[14px] bg-foreground/[0.04] p-3"
    >
      <label htmlFor={`${id}-text`} className="sr-only">
        {KIND[note.kind].label}
      </label>
      <textarea
        id={`${id}-text`}
        // eslint-disable-next-line jsx-a11y/no-autofocus -- el usuario acaba de pulsar «Editar»
        autoFocus
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={submitOnCtrlEnter}
        className={cn(textareaClass, "min-h-20")}
      />
      <div className="flex items-center gap-2">
        <label htmlFor={`${id}-page`} className="text-[14px] text-muted-foreground">
          Página
        </label>
        <input id={`${id}-page`} type="number" inputMode="numeric" min={1} value={page} onChange={(e) => setPage(e.target.value)} placeholder="—" className={pageInputClass} />
        <PillButton variant="ghost" onClick={onCancel} className="ml-auto h-9 px-3 text-[13px]">
          Cancelar
        </PillButton>
        <PillButton type="submit" className="h-9 px-4 text-[13px]">
          Guardar cambios
        </PillButton>
      </div>
    </form>
  )
}
