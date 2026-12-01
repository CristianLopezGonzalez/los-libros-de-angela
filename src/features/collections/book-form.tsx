import { Check, ImagePlus, Link2, Plus, Star, X } from "lucide-react"
import { useRef, useState, type FormEvent, type ReactNode } from "react"

import { BookCover } from "@/components/common/book-cover"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Field, TextAreaField } from "@/components/common/form-field"
import { PillButton } from "@/components/common/pill-button"
import { iconButton, selectClass } from "@/components/common/styles"
import { useBookDraft, type BookDraft, type BookInput } from "@/features/collections/use-book-draft"
import type { Category } from "@/lib/categories"
import { coverSrc } from "@/lib/covers"
import { MAX_PHOTOS, type Book } from "@/lib/data"
import { storeOf } from "@/lib/stores"
import { cn } from "@/lib/utils"

/* Piezas del formulario de un libro. El asistente de crear las enseña de una en una; editar, todas juntas. */

/** Fotos: hasta 3, la primera es la portada. Se pueden elegir o arrastrar. */
export function PhotosField({ draft, large = false }: { draft: BookDraft; large?: boolean }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const { photos, room, busy } = draft

  return (
    <div
      onDragOver={(e) => {
        if (room === 0) return
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        draft.addPhotos(e.dataTransfer.files)
      }}
    >
      {large && photos.length === 0 ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className={cn(
            "grid min-h-[260px] w-full place-items-center rounded-[18px] border border-dashed border-foreground/20 bg-foreground/[0.03] p-6 text-center transition-colors duration-150 ease-out hover:border-foreground/35 hover:bg-foreground/[0.06] disabled:opacity-60",
            over && "border-primary bg-primary/[0.06]",
          )}
        >
          <span className="grid justify-items-center gap-3">
            <span className="grid size-14 place-items-center rounded-full bg-background text-primary shadow-sm">
              <ImagePlus className="size-6" />
            </span>
            <span className="text-[16px] font-semibold">{busy ? "Preparando…" : "Elegir fotos"}</span>
            <span className="text-[14px] text-muted-foreground">
              Hasta {MAX_PHOTOS}<span className="hidden sm:inline"> · o arrástralas aquí</span>
            </span>
          </span>
        </button>
      ) : (
      <ul className={cn("grid grid-cols-3 gap-3 sm:gap-4", large ? "sm:gap-5" : "max-w-[420px]")}>
        {photos.map((src, i) => (
          <li key={src} className="relative">
            <img
              src={coverSrc(src)}
              alt={i === 0 ? "Portada" : `Foto ${i + 1}`}
              className="aspect-[2/3] w-full rounded-[6px_10px_10px_6px] bg-foreground/5 object-cover shadow-[0_8px_20px_rgb(0_0_0/0.14)]"
            />
            {i === 0 ? (
              <span className="absolute bottom-2 left-2 rounded-full bg-black/65 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur-sm">Portada</span>
            ) : (
              <button
                type="button"
                onClick={() => draft.makeCover(i)}
                className="absolute bottom-2 left-2 inline-flex h-8 items-center gap-1.5 rounded-full bg-background/90 px-3 text-[12px] font-medium shadow-sm backdrop-blur transition-colors duration-150 ease-out hover:bg-background"
              >
                <Star className="size-3.5" /> Portada
                <span className="sr-only">: usar la foto {i + 1} como portada</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => draft.removePhoto(i)}
              aria-label={`Quitar ${i === 0 ? "la portada" : `la foto ${i + 1}`}`}
              className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-background/90 shadow-sm backdrop-blur transition-[background-color,transform] duration-150 ease-out hover:bg-background active:scale-95 motion-reduce:active:scale-100"
            >
              <X className="size-4" />
            </button>
          </li>
        ))}
        {room > 0 && (
          <li>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className={cn(
                "grid aspect-[2/3] w-full place-items-center rounded-[6px_10px_10px_6px] border border-dashed border-foreground/20 bg-foreground/[0.03] p-3 text-center text-[13px] font-medium text-muted-foreground transition-colors duration-150 ease-out hover:border-foreground/35 hover:bg-foreground/[0.06] hover:text-foreground disabled:opacity-60",
                over && "border-primary bg-primary/[0.06] text-primary",
              )}
            >
              <span className="grid justify-items-center gap-2">
                <ImagePlus className="size-6" />
                {busy ? "Preparando…" : photos.length === 0 ? "Añadir fotos" : "Añadir otra"}
                <span className="text-[12px] font-normal">
                  {photos.length} de {MAX_PHOTOS}
                </span>
              </span>
            </button>
          </li>
        )}
      </ul>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          draft.addPhotos(e.target.files)
          e.target.value = ""
        }}
      />
    </div>
  )
}

/** Título, autor o autora y sección. */
export function DetailsFields({ draft, collections }: { draft: BookDraft; collections: Category[] }) {
  return (
    <div className="grid gap-4">
      <Field
        id={draft.fieldId("title")}
        label="Título"
        value={draft.title}
        onChange={(e) => draft.setTitle(e.target.value)}
        error={draft.errors.title}
        autoComplete="off"
        required
      />
      <Field
        id={draft.fieldId("author")}
        label="Autor o autora"
        value={draft.author}
        onChange={(e) => draft.setAuthor(e.target.value)}
        error={draft.errors.author}
        autoComplete="off"
        required
      />
      <div className="grid content-start gap-1.5">
        <label htmlFor={draft.fieldId("collection")} className="text-[14px] font-medium">
          Sección
        </label>
        <select id={draft.fieldId("collection")} value={draft.collectionId} onChange={(e) => draft.setCollectionId(e.target.value)} className={selectClass}>
          {collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

/** Descripción de Angela: por qué lo quiere o qué edición exactamente. Se ve en la página del libro. */
export function NoteField({ draft, tall = false, hideLabel = false }: { draft: BookDraft; tall?: boolean; hideLabel?: boolean }) {
  return (
    <TextAreaField
      id={draft.fieldId("note")}
      label="Descripción"
      hideLabel={hideLabel}
      className={tall ? "min-h-44" : "min-h-32"}
      value={draft.note}
      onChange={(e) => draft.setNote(e.target.value)}
      placeholder="Por ejemplo: es la edición con los cantos pintados, me falta para completar la saga…"
      hint={hideLabel ? undefined : "Opcional. La verá quien abra el libro."}
    />
  )
}

/** Enlaces a tiendas, cada uno con la tienda reconocida. */
export function LinksField({ draft }: { draft: BookDraft }) {
  return (
    <div>
      <ul className="grid gap-3">
        {draft.links.map((link, i) => (
          <LinkRow
            key={link.key}
            id={draft.fieldId(`link-${i}`)}
            index={i}
            value={link.url}
            error={draft.errors.links?.[i]}
            canRemove={draft.links.length > 1 || link.url.trim() !== ""}
            onChange={(v) => draft.setLink(i, v)}
            onRemove={() => draft.removeLink(i)}
          />
        ))}
      </ul>
      <PillButton variant="ghost" className="mt-3 -ml-3" onClick={draft.addLink}>
        <Plus /> Añadir otro enlace
      </PillButton>
    </div>
  )
}

type BookFormProps = {
  book: Book
  collection: Category
  collections: Category[]
  onSubmit: (input: BookInput) => void
  onCancel: () => void
}

/**
 * Editar un libro: cada parte en su tarjeta y, al lado, una vista previa en directo
 * con los botones siempre a mano (abajo y fijos en el móvil).
 */
export function BookForm({ book, collection, collections, onSubmit, onCancel }: BookFormProps) {
  const draft = useBookDraft(book, collection)
  // Foto de lo guardado, para saber si hay cambios sin guardar.
  const [saved] = useState(() => JSON.stringify(draft.toInput()))
  const changed = JSON.stringify(draft.toInput()) !== saved
  const section = collections.find((c) => c.id === draft.collectionId)

  function submit(e: FormEvent) {
    e.preventDefault()
    if (draft.checkDetails() && draft.checkLinks()) onSubmit(draft.toInput())
  }

  const cancel = changed ? (
    <ConfirmDialog
      trigger={<PillButton variant="ghost">Cancelar</PillButton>}
      title="¿Descartar los cambios?"
      description="Lo que has cambiado en este libro no se guardará."
      confirmLabel="Descartar cambios"
      cancelLabel="Seguir editando"
      destructive
      onConfirm={onCancel}
    />
  ) : (
    <PillButton variant="ghost" onClick={onCancel}>
      Cancelar
    </PillButton>
  )
  const save = (
    <PillButton type="submit" className="h-11 px-5" disabled={draft.busy || !changed}>
      <Check /> Guardar cambios
    </PillButton>
  )

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start lg:gap-8">
      <div className="grid gap-5">
        <Card title="Fotos" hint={`Hasta ${MAX_PHOTOS}. La primera es la portada que se ve en la colección.`}>
          <PhotosField draft={draft} />
        </Card>
        <Card title="El libro">
          <DetailsFields draft={draft} collections={collections} />
        </Card>
        <Card title="Descripción" hint="Opcional. La verá quien abra el libro.">
          <NoteField draft={draft} hideLabel />
        </Card>
        <Card title="Dónde comprarlo" hint="Pega el enlace de Amazon, Casa del Libro u otra tienda. La reconocemos sola.">
          <LinksField draft={draft} />
        </Card>
      </div>

      {/* Ordenador: vista previa en su sitio (no acompaña al scroll) */}
      <aside className="hidden lg:block" aria-label="Vista previa">
        <div className="rounded-[22px] bg-card p-5 ring-1 ring-foreground/[0.07]">
          <p className="text-[12px] font-semibold tracking-[0.04em] text-muted-foreground uppercase">Así se verá</p>
          <div className="mt-4 flex justify-center rounded-[14px] bg-foreground/[0.04] px-6 py-6">
            {draft.photos[0] ? (
              <BookCover cover={{ slug: draft.photos[0], title: draft.title }} width="132px" decorative />
            ) : (
              <span className="grid aspect-[2/3] w-[132px] place-items-center rounded-[4px_8px_8px_4px] bg-foreground/[0.08] p-3 text-center text-[13px] font-semibold">
                {draft.title || "Sin portada"}
              </span>
            )}
          </div>
          <p className="mt-4 line-clamp-2 text-[16px] leading-snug font-semibold tracking-[-0.01em] text-balance">{draft.title || "Sin título"}</p>
          <p className="mt-0.5 line-clamp-1 text-[14px] text-muted-foreground">{draft.author || "Sin autor"}</p>
          {section && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
              <section.Icon className="size-4" /> {section.label}
            </p>
          )}
        </div>
      </aside>

      {/* Guardar y cancelar: barra fija abajo para tenerlos siempre a mano */}
      <div className="sticky bottom-0 z-10 -mx-5 flex items-center justify-between gap-3 border-t border-border bg-background/90 px-5 py-3 backdrop-blur md:-mx-10 md:px-10 lg:col-span-2 lg:-mx-14 lg:px-14">
        <div className="hidden sm:block">
          <SaveStatus changed={changed} />
        </div>
        <div className="ml-auto flex gap-2">
          {cancel}
          {save}
        </div>
      </div>
    </form>
  )
}

function SaveStatus({ changed }: { changed: boolean }) {
  return (
    <p className="flex items-center gap-2 text-[13px] whitespace-nowrap text-muted-foreground" aria-live="polite">
      <span aria-hidden="true" className={cn("size-2 rounded-full transition-colors duration-200", changed ? "bg-amber-500" : "bg-foreground/20")} />
      {changed ? "Cambios sin guardar" : "Sin cambios"}
    </p>
  )
}

function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-[22px] bg-card p-5 ring-1 ring-foreground/[0.07] sm:p-7">
      <legend className="float-left w-full text-[17px] font-semibold tracking-[-0.01em]">{title}</legend>
      {hint && <p className="clear-both pt-1 text-[14px] text-muted-foreground">{hint}</p>}
      <div className="clear-both pt-5">{children}</div>
    </fieldset>
  )
}

type LinkRowProps = {
  id: string
  index: number
  value: string
  error?: string
  canRemove: boolean
  onChange: (value: string) => void
  onRemove: () => void
}

/** Un enlace: a la izquierda el logo de la tienda que se reconoce, debajo su nombre. */
function LinkRow({ id, index, value, error, canRemove, onChange, onRemove }: LinkRowProps) {
  const store = value.trim() ? storeOf(value) : null
  const status = error ?? (store ? (store.logo ? store.name : `Otra tienda: ${store.name}`) : undefined)
  return (
    <li>
      <label htmlFor={id} className="sr-only">
        Enlace {index + 1}
      </label>
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-foreground/[0.06] text-muted-foreground">
          {store?.logo ? <img src={store.logo} alt="" width={44} height={44} className="size-full object-cover" /> : <Link2 className="size-[18px]" />}
        </span>
        <input
          id={id}
          type="url"
          inputMode="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://www.amazon.es/…"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={status ? `${id}-status` : undefined}
          className="h-11 min-w-0 flex-1 rounded-[12px] border border-input bg-background px-3.5 text-[15px] transition-[border-color,box-shadow] duration-150 ease-out outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 aria-invalid:border-destructive aria-invalid:ring-destructive/15"
        />
        {canRemove && (
          <button type="button" onClick={onRemove} className={iconButton} aria-label={`Quitar el enlace ${index + 1}`}>
            <X />
          </button>
        )}
      </div>
      {status && (
        <p id={`${id}-status`} className={cn("mt-1.5 pl-[52px] text-[13px]", error ? "text-destructive" : "font-medium text-muted-foreground")}>
          {status}
        </p>
      )}
    </li>
  )
}
