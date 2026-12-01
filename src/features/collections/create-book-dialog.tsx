import { ArrowLeft, ArrowRight, X } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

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
import { DetailsFields, LinksField, NoteField, PhotosField } from "@/features/collections/book-form"
import { NO_SPACE, useBookDraft } from "@/features/collections/use-book-draft"
import type { Category } from "@/lib/categories"
import { MAX_PHOTOS, newBookId, useBooks, type Book } from "@/lib/data"
import { cn } from "@/lib/utils"

const STEPS = [
  { title: "Empieza por las fotos", text: `Hasta ${MAX_PHOTOS}: la portada y, si quieres, el lomo, los cantos o el interior. La primera es la que se ve en la colección.` },
  { title: "¿Qué libro es?", text: "El título y quién lo ha escrito, tal como quieres que aparezcan." },
  { title: "Cuéntalo con tus palabras", text: "Por qué lo quieres, qué tiene de especial esa edición o cualquier cosa que ayude a acertar. Puedes dejarlo vacío." },
  { title: "¿Dónde se puede comprar?", text: "Pega el enlace de Amazon, Casa del Libro u otra tienda. La reconocemos sola. Puedes dejarlo vacío." },
] as const

type CreateBookDialogProps = {
  open: boolean
  /** Sección desde la que se abre: sale ya elegida. */
  collection: Category
  collections: Category[]
  /** Cambia cada vez que se abre, para empezar siempre en blanco. */
  session: string
  onClose: () => void
  onCreated: (book: Book) => void
}

/** Crear un libro en un modal amplio, paso a paso: fotos → datos → dónde comprarlo. */
export function CreateBookDialog({ open, session, onClose, ...rest }: CreateBookDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <Wizard key={session} onClose={onClose} {...rest} />
    </Dialog>
  )
}

function Wizard({ collection, collections, onClose, onCreated }: Omit<CreateBookDialogProps, "open" | "session">) {
  const draft = useBookDraft(null, collection)
  const [books, setBooks] = useBooks()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState<1 | -1>(1)
  const [confirmClose, setConfirmClose] = useState(false)
  const reduce = useReducedMotion()
  const last = step === STEPS.length - 1

  // Al cambiar de paso, el foco va al primer campo de ese paso (cuando ya está pintado).
  const go = (to: number) => {
    setDir(to > step ? 1 : -1)
    setStep(to)
    const first = to === 1 ? "title" : to === 2 ? "note" : to === 3 ? "link-0" : null
    if (first) requestAnimationFrame(() => draft.focus(first))
  }

  function next(e: FormEvent) {
    e.preventDefault()
    if (draft.busy) return
    if (step === 1 && !draft.checkDetails()) return
    if (!last) return go(step + 1)
    if (!draft.checkLinks()) return
    const book: Book = { id: newBookId(draft.title, books), ...draft.toInput() }
    if (!setBooks((prev) => [...prev, book])) return toast.error(NO_SPACE)
    onCreated(book)
  }

  // Cerrar con algo escrito pide confirmación para no perderlo sin querer.
  const guard = (e: Event) => {
    if (!draft.dirty) return
    e.preventDefault()
    setConfirmClose(true)
  }

  const nextLabel = last ? "Publicar libro" : step === 0 && draft.photos.length === 0 ? "Seguir sin fotos" : "Siguiente"

  return (
    <DialogContent
      showCloseButton={false}
      // El foco empieza en el modal (no en la ✕): el lector de pantalla lee el título del paso.
      onOpenAutoFocus={(e) => {
        e.preventDefault()
        ;(e.currentTarget as HTMLElement | null)?.focus()
      }}
      onEscapeKeyDown={guard}
      onInteractOutside={guard}
      className="flex max-h-[calc(100svh-1.5rem)] flex-col gap-0 overflow-hidden rounded-[24px] p-0 sm:max-w-[760px]"
    >
      <form onSubmit={next} noValidate className="flex min-h-0 flex-1 flex-col">
        {/* Cabecera: sección y progreso */}
        <div className="px-6 pt-6 sm:px-9 sm:pt-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {/* Progreso: el paso actual es una píldora; los hechos, puntos de color; los que faltan, puntos grises */}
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
              onClick={() => (draft.dirty ? setConfirmClose(true) : onClose())}
              className="-mr-2 grid size-9 place-items-center rounded-full text-muted-foreground transition-[background-color,color,transform] duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground active:scale-95 motion-reduce:active:scale-100"
            >
              <X className="size-[18px]" />
              <span className="sr-only">Cerrar</span>
            </button>
          </div>
        </div>

        {/* Paso actual */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-7 pb-8 sm:px-9">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: reduce ? 0 : dir * 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="min-h-[340px]"
          >
            <DialogTitle className="font-heading text-[clamp(24px,3vw,30px)] leading-[1.1] font-extrabold tracking-[-0.03em] text-balance">
              {STEPS[step].title}
            </DialogTitle>
            <DialogDescription className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-muted-foreground text-pretty">
              {STEPS[step].text}
            </DialogDescription>
            <div className="mt-6">
              {step === 0 && <PhotosField draft={draft} large />}
              {step === 1 && <DetailsFields draft={draft} collections={collections} />}
              {step === 2 && <NoteField draft={draft} tall />}
              {step === 3 && <LinksField draft={draft} />}
            </div>
          </motion.div>
        </div>

        {/* Navegación */}
        <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-4 sm:px-9">
          {step > 0 ? (
            <PillButton variant="ghost" className="-ml-3" onClick={() => go(step - 1)}>
              <ArrowLeft /> Atrás
            </PillButton>
          ) : (
            <span />
          )}
          <PillButton type="submit" className="h-11 px-5" disabled={draft.busy}>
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
