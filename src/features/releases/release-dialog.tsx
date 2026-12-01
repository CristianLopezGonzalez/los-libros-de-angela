import { ImagePlus, Link2, X } from "lucide-react"
import { useId, useRef, useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Field } from "@/components/common/form-field"
import { PillButton } from "@/components/common/pill-button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { coverSrc } from "@/lib/covers"
import type { Release } from "@/lib/data"
import { resizeBookPhoto } from "@/lib/image"
import { normalizeUrl, parseUrl, storeOf } from "@/lib/stores"
import { cn } from "@/lib/utils"

export type ReleaseInput = Omit<Release, "id">

type ReleaseDialogProps = {
  open: boolean
  /** Salida que se edita, o `null` para añadir una nueva. */
  release: Release | null
  /** Fecha ya elegida al añadir desde un día del calendario ("AAAA-MM-DD"). */
  initialDate?: string
  /** Cambia cada vez que se abre, para empezar con los datos correctos. */
  session: string
  onClose: () => void
  onSave: (input: ReleaseInput) => boolean
}

/** Añadir o editar una salida del calendario: portada, título, autor, fecha y enlace. */
export function ReleaseDialog({ open, release, initialDate, session, onClose, onSave }: ReleaseDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent showCloseButton={false} className="max-h-[calc(100svh-1.5rem)] gap-0 overflow-y-auto rounded-[24px] p-0 sm:max-w-[640px]">
        <ReleaseForm key={session} release={release} initialDate={initialDate} onClose={onClose} onSave={onSave} />
      </DialogContent>
    </Dialog>
  )
}

type Errors = { title?: string; author?: string; date?: string; link?: string }

function ReleaseForm({ release, initialDate, onClose, onSave }: Omit<ReleaseDialogProps, "open" | "session">) {
  const uid = useId()
  const fileRef = useRef<HTMLInputElement>(null)
  const [photo, setPhoto] = useState(release?.photo ?? null)
  const [title, setTitle] = useState(release?.title ?? "")
  const [author, setAuthor] = useState(release?.author ?? "")
  const [date, setDate] = useState(release?.date ?? initialDate ?? "")
  const [link, setLink] = useState(release?.link ?? "")
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const store = link.trim() ? storeOf(link) : null

  async function pick(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith("image/")) return toast.error("Elige una imagen (JPG, PNG o WebP).")
    setBusy(true)
    try {
      setPhoto(await resizeBookPhoto(file))
    } catch {
      toast.error("No se ha podido leer esa imagen. Prueba con otra.")
    } finally {
      setBusy(false)
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    const next: Errors = {
      title: title.trim() ? undefined : "Escribe el título.",
      author: author.trim() ? undefined : "Escribe quién lo ha escrito.",
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? undefined : "Elige el día en que sale.",
      link: !link.trim() || parseUrl(link) ? undefined : "Este enlace no parece una web. Cópialo entero desde la tienda.",
    }
    setErrors(next)
    const first = (Object.keys(next) as (keyof Errors)[]).find((k) => next[k])
    if (first) return document.getElementById(`${uid}-${first}`)?.focus()
    const ok = onSave({ title: title.trim(), author: author.trim(), date, photo, link: link.trim() ? normalizeUrl(link) : null })
    if (ok) onClose()
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex items-start justify-between gap-4 px-6 pt-6 sm:px-8 sm:pt-8">
        <div>
          <DialogTitle className="font-heading text-[clamp(22px,3vw,28px)] leading-[1.1] font-extrabold tracking-[-0.03em]">
            {release ? "Editar salida" : "Nueva salida"}
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-[15px] text-muted-foreground">Un libro que está por salir y no quieres perderte.</DialogDescription>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="-mt-1 -mr-2 grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground active:scale-95 motion-reduce:active:scale-100"
        >
          <X className="size-[18px]" />
          <span className="sr-only">Cerrar</span>
        </button>
      </div>

      <div className="grid gap-6 px-6 pt-6 pb-7 sm:grid-cols-[140px_1fr] sm:px-8">
        {/* Portada */}
        <div className="flex flex-col items-center gap-2 sm:items-stretch">
          {photo ? (
            <div className="relative w-[120px] sm:w-full">
              <img src={coverSrc(photo)} alt="Portada" className="aspect-[2/3] w-full rounded-[4px_8px_8px_4px] object-cover shadow-[0_8px_20px_rgb(0_0_0/0.14)]" />
              <button
                type="button"
                onClick={() => setPhoto(null)}
                aria-label="Quitar la portada"
                className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-background/90 shadow-sm backdrop-blur transition-colors duration-150 ease-out hover:bg-background"
              >
                <X className="size-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="grid aspect-[2/3] w-[120px] place-items-center rounded-[4px_8px_8px_4px] border border-dashed border-foreground/20 bg-foreground/[0.03] p-3 text-center text-[13px] font-medium text-muted-foreground transition-colors duration-150 ease-out hover:border-foreground/35 hover:bg-foreground/[0.06] hover:text-foreground sm:w-full"
            >
              <span className="grid justify-items-center gap-2">
                <ImagePlus className="size-6" />
                {busy ? "Preparando…" : "Añadir portada"}
              </span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              pick(e.target.files?.[0])
              e.target.value = ""
            }}
          />
        </div>

        {/* Datos */}
        <div className="grid content-start gap-4">
          <Field id={`${uid}-title`} label="Título" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} autoComplete="off" />
          <Field id={`${uid}-author`} label="Autor o autora" value={author} onChange={(e) => setAuthor(e.target.value)} error={errors.author} autoComplete="off" />
          <Field id={`${uid}-date`} label="Fecha de salida" type="date" value={date} onChange={(e) => setDate(e.target.value)} error={errors.date} />
          <div className="grid gap-1.5">
            <label htmlFor={`${uid}-link`} className="text-[14px] font-medium">
              Enlace a la tienda <span className="font-normal text-muted-foreground">(opcional)</span>
            </label>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-foreground/[0.06] text-muted-foreground">
                {store?.logo ? <img src={store.logo} alt="" className="size-full object-cover" /> : <Link2 className="size-[18px]" />}
              </span>
              <input
                id={`${uid}-link`}
                type="url"
                inputMode="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://www.amazon.es/…"
                autoComplete="off"
                aria-invalid={errors.link ? true : undefined}
                aria-describedby={`${uid}-link-status`}
                className="h-11 min-w-0 flex-1 rounded-[12px] border border-input bg-background px-3.5 text-[15px] transition-[border-color,box-shadow] duration-150 ease-out outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 aria-invalid:border-destructive aria-invalid:ring-destructive/15"
              />
            </div>
            <p id={`${uid}-link-status`} className={cn("pl-[52px] text-[13px]", errors.link ? "text-destructive" : "font-medium text-muted-foreground")}>
              {errors.link ?? (store ? (store.logo ? store.name : `Otra tienda: ${store.name}`) : "Para reservarlo o comprarlo en preventa.")}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-border px-6 py-4 sm:px-8">
        <PillButton variant="ghost" onClick={onClose}>
          Cancelar
        </PillButton>
        <PillButton type="submit" className="h-11 px-5" disabled={busy}>
          {release ? "Guardar cambios" : "Añadir al calendario"}
        </PillButton>
      </div>
    </form>
  )
}
