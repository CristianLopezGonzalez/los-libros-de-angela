import { ArrowLeft, ArrowRight, ImagePlus, X } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useId, useRef, useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Field } from "@/components/common/form-field"
import { PillButton } from "@/components/common/pill-button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { checkEntry, EMPTY_ENTRY, type EntryValues } from "@/features/shelf/entry"
import { ShelfEntryFields } from "@/features/shelf/shelf-entry-fields"
import type { DirectBook } from "@/features/shelf/use-shelf"
import { coverSrc } from "@/lib/covers"
import { resizeBookPhoto } from "@/lib/image"
import { cn } from "@/lib/utils"

const STEPS = [
  { title: "Empieza por la portada", text: "Una foto de la portada para verlo en tu estantería. Puedes seguir sin ella." },
  { title: "¿Qué libro es?", text: "El título y quién lo ha escrito." },
  { title: "¿Cómo lo llevas?", text: "Cuántas páginas tiene y en qué punto estás. Con las páginas calculamos tu progreso." },
] as const

type Props = { open: boolean; session: string; onClose: () => void; onSave: (book: DirectBook) => boolean }

/** Añadir a la estantería un libro que no pasó por deseos, paso a paso: portada → título y autor → estado y páginas. */
export function AddBookDialog({ open, session, onClose, onSave }: Props) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <Wizard key={session} onClose={onClose} onSave={onSave} />
    </Dialog>
  )
}

type Errors = { title?: string; author?: string; pages?: string; currentPage?: string }

function Wizard({ onClose, onSave }: Omit<Props, "open" | "session">) {
  const id = useId()
  const reduce = useReducedMotion()
  const fileRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState<1 | -1>(1)
  const [photo, setPhoto] = useState<string | null>(null)
  const [title, setTitle] = useState("")
  const [author, setAuthor] = useState("")
  const [entry, setEntry] = useState<EntryValues>(EMPTY_ENTRY)
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [confirmClose, setConfirmClose] = useState(false)
  const last = step === STEPS.length - 1
  const dirty = photo !== null || title.trim() !== "" || author.trim() !== "" || entry.pages.trim() !== ""

  const focus = (name: string) => requestAnimationFrame(() => document.getElementById(`${id}-${name}`)?.focus())
  const go = (to: number) => {
    setDir(to > step ? 1 : -1)
    setStep(to)
    if (to === 1) focus("title")
    if (to === 2) focus("pages")
  }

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

  function next(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    if (step === 1) {
      const errs: Errors = { title: title.trim() ? undefined : "Escribe el título.", author: author.trim() ? undefined : "Escribe quién lo ha escrito." }
      setErrors(errs)
      if (errs.title) return focus("title")
      if (errs.author) return focus("author")
    }
    if (!last) return go(step + 1)
    const checked = checkEntry(entry)
    setErrors(checked.errors)
    const first = Object.keys(checked.errors)[0]
    if (first) return focus(first)
    if (onSave({ title: title.trim(), author: author.trim(), photo, pages: checked.pages, status: entry.status, currentPage: checked.current })) onClose()
  }

  const guard = (e: Event) => {
    if (!dirty) return
    e.preventDefault()
    setConfirmClose(true)
  }

  const nextLabel = last ? "Añadir a la estantería" : step === 0 && !photo ? "Seguir sin portada" : "Siguiente"

  return (
    <DialogContent
      showCloseButton={false}
      onOpenAutoFocus={(e) => {
        e.preventDefault()
        ;(e.currentTarget as HTMLElement | null)?.focus()
      }}
      onEscapeKeyDown={guard}
      onInteractOutside={guard}
      className="flex max-h-[calc(100svh-1.5rem)] flex-col gap-0 overflow-hidden rounded-[24px] p-0 sm:max-w-[640px]"
    >
      <form onSubmit={next} noValidate className="flex min-h-0 flex-1 flex-col">
        {/* Progreso */}
        <div className="flex items-center justify-between gap-4 px-6 pt-6 sm:px-8 sm:pt-7">
          <div className="flex items-center gap-3">
            <ol className="flex items-center gap-1.5" aria-label="Pasos">
              {STEPS.map((s, i) => (
                <li key={s.title} aria-current={i === step ? "step" : undefined}>
                  <span className="sr-only">
                    {s.title}
                    {i < step ? " (hecho)" : ""}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "block h-2 rounded-full transition-[width,background-color] duration-300 ease-(--ease-out) motion-reduce:transition-none",
                      i === step ? "w-6 bg-primary" : i < step ? "w-2 bg-primary/45" : "w-2 bg-foreground/15",
                    )}
                  />
                </li>
              ))}
            </ol>
            <p className="text-[13px] font-medium text-muted-foreground">
              Paso {step + 1} de {STEPS.length}
            </p>
          </div>
          <button
            type="button"
            onClick={() => (dirty ? setConfirmClose(true) : onClose())}
            className="-mr-2 grid size-9 place-items-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground active:scale-95 motion-reduce:active:scale-100"
          >
            <X className="size-[18px]" />
            <span className="sr-only">Cerrar</span>
          </button>
        </div>

        {/* Paso actual */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-6 pb-8 sm:px-8">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: reduce ? 0 : dir * 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="min-h-[320px]"
          >
            <DialogTitle className="font-heading text-[clamp(24px,3vw,30px)] leading-[1.1] font-extrabold tracking-[-0.03em] text-balance">{STEPS[step].title}</DialogTitle>
            <DialogDescription className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground text-pretty">{STEPS[step].text}</DialogDescription>

            <div className="mt-6">
              {step === 0 &&
                (photo ? (
                  <div className="flex flex-col items-center gap-4">
                    <img src={coverSrc(photo)} alt="Portada" className="aspect-[2/3] w-[min(200px,52vw)] rounded-[4px_8px_8px_4px] object-cover shadow-[0_18px_40px_-10px_rgb(0_0_0/0.4)]" />
                    <div className="flex gap-2">
                      <PillButton variant="secondary" onClick={() => fileRef.current?.click()} disabled={busy}>
                        <ImagePlus /> Cambiar
                      </PillButton>
                      <PillButton variant="ghost" onClick={() => setPhoto(null)}>
                        <X /> Quitar
                      </PillButton>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={busy}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setOver(true)
                    }}
                    onDragLeave={() => setOver(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setOver(false)
                      pick(e.dataTransfer.files[0])
                    }}
                    className={cn(
                      "grid min-h-[260px] w-full place-items-center rounded-[18px] border border-dashed border-foreground/20 bg-foreground/[0.03] p-6 text-center transition-colors duration-150 ease-out hover:border-foreground/35 hover:bg-foreground/[0.06] disabled:opacity-60",
                      over && "border-primary bg-primary/[0.06]",
                    )}
                  >
                    <span className="grid justify-items-center gap-3">
                      <span className="grid size-14 place-items-center rounded-full bg-background text-primary shadow-sm">
                        <ImagePlus className="size-6" />
                      </span>
                      <span className="text-[16px] font-semibold">{busy ? "Preparando…" : "Elegir portada"}</span>
                      <span className="hidden text-[14px] text-muted-foreground sm:block">o arrástrala aquí</span>
                    </span>
                  </button>
                ))}
              {step === 1 && (
                <div className="grid gap-4">
                  <Field id={`${id}-title`} label="Título" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} autoComplete="off" />
                  <Field id={`${id}-author`} label="Autor o autora" value={author} onChange={(e) => setAuthor(e.target.value)} error={errors.author} autoComplete="off" />
                </div>
              )}
              {step === 2 && <ShelfEntryFields
                  id={id}
                  values={entry}
                  errors={errors}
                  onChange={(v) => {
                    setEntry(v)
                    setErrors({})
                  }}
                />}
            </div>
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
          </motion.div>
        </div>

        {/* Navegación */}
        <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-4 sm:px-8">
          {step > 0 ? (
            <PillButton variant="ghost" className="-ml-3" onClick={() => go(step - 1)}>
              <ArrowLeft /> Atrás
            </PillButton>
          ) : (
            <span />
          )}
          <PillButton type="submit" className="h-11 px-5" disabled={busy}>
            {nextLabel} {!last && <ArrowRight />}
          </PillButton>
        </div>
      </form>

      <AlertDialog open={confirmClose} onOpenChange={setConfirmClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Descartar este libro?</AlertDialogTitle>
            <AlertDialogDescription>Lo que has añadido hasta ahora no se guardará.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Seguir con el libro</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onClose}>
              Descartar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DialogContent>
  )
}
