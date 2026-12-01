import { BookCheck } from "lucide-react"
import { useId, useState, type FormEvent } from "react"

import { PillButton } from "@/components/common/pill-button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { checkEntry, EMPTY_ENTRY, type EntryValues } from "@/features/shelf/entry"
import { ShelfEntryFields } from "@/features/shelf/shelf-entry-fields"
import type { ShelfEntry } from "@/features/shelf/use-shelf"
import { cn } from "@/lib/utils"

type OwnedButtonProps = {
  title: string
  /** De dónde sale el libro, para explicarlo. */
  from: "lista" | "calendario"
  compact?: boolean
  onConfirm: (entry: ShelfEntry) => void
}

/** «Ya lo tengo» (solo Angela): pide páginas y estado, y pasa el libro a la estantería. */
export function OwnedButton({ title, from, compact = false, onConfirm }: OwnedButtonProps) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <PillButton variant="secondary" className={cn(compact && "h-9 px-3 text-[13px]")}>
          <BookCheck /> Ya lo tengo
        </PillButton>
      </DialogTrigger>
      <DialogContent className="gap-0 rounded-[24px] p-0 sm:max-w-[460px]">
        {open && (
          <EntryForm
            title={title}
            from={from}
            onCancel={() => setOpen(false)}
            onConfirm={(entry) => {
              onConfirm(entry)
              setOpen(false)
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function EntryForm({ title, from, onCancel, onConfirm }: Omit<OwnedButtonProps, "compact"> & { onCancel: () => void }) {
  const id = useId()
  const [values, setValues] = useState<EntryValues>(EMPTY_ENTRY)
  const [errors, setErrors] = useState<{ pages?: string; currentPage?: string }>({})

  function submit(e: FormEvent) {
    e.preventDefault()
    const { errors, pages, current } = checkEntry(values)
    setErrors(errors)
    const first = Object.keys(errors)[0]
    if (first) return document.getElementById(`${id}-${first}`)?.focus()
    onConfirm({ pages, status: values.status, currentPage: current })
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="px-6 pt-6 sm:px-7 sm:pt-7">
        <DialogTitle className="pr-6 text-[20px] leading-snug font-bold tracking-[-0.02em] text-balance">¿Ya tienes «{title}»?</DialogTitle>
        <DialogDescription className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground text-pretty">
          {from === "lista"
            ? "Pasará a tu estantería y dejará de aparecer en deseos. Si te equivocas, puedes devolverlo desde su ficha."
            : "Pasará a tu estantería y saldrá del calendario de salidas."}
        </DialogDescription>
      </div>
      <div className="px-6 pt-5 pb-6 sm:px-7">
        <ShelfEntryFields
          id={id}
          values={values}
          errors={errors}
          onChange={(v) => {
            setValues(v)
            setErrors({})
          }}
        />
      </div>
      <div className="flex justify-end gap-3 border-t border-border px-6 py-4 sm:px-7">
        <PillButton variant="ghost" onClick={onCancel}>
          Todavía no
        </PillButton>
        <PillButton type="submit" className="h-11 px-5">
          A la estantería
        </PillButton>
      </div>
    </form>
  )
}
