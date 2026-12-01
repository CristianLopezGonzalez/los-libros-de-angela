import { ArrowRight, Gift } from "lucide-react"
import { useId, useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { PillButton } from "@/components/common/pill-button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { selectClass } from "@/features/admin/styles"
import { useCategories } from "@/lib/categories"
import { bookUrl, newBookId, useBooks, useReleases, type Book, type Release } from "@/lib/data"

/** «Pasar a deseos» (solo Angela, cuando la salida ya ha llegado): elige sección y la salida se convierte en un deseo. */
export function MoveToWishesButton({ release }: { release: Release }) {
  const id = useId()
  const categories = useCategories()
  const [books, setBooks] = useBooks()
  const [, setReleases] = useReleases()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [collectionId, setCollectionId] = useState(categories[0]?.id ?? "")

  function submit(e: FormEvent) {
    e.preventDefault()
    const book: Book = {
      id: newBookId(release.title, books),
      collectionId,
      title: release.title,
      author: release.author,
      photos: release.photo ? [release.photo] : [],
      links: release.link ? [release.link] : [],
      note: null,
    }
    if (!setBooks((prev) => [...prev, book])) return toast.error("No se ha podido guardar: no queda espacio en este navegador.")
    setReleases((prev) => prev.filter((r) => r.id !== release.id))
    setOpen(false)
    const section = categories.find((c) => c.id === collectionId)
    const url = bookUrl(book, categories)
    toast.success("Pasado a deseos", {
      description: `«${book.title}» ya está en ${section?.label ?? "tus deseos"} y se puede reservar.`,
      action: url ? { label: "Ver", onClick: () => navigate(url) } : undefined,
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <PillButton variant="secondary" className="h-9 px-3 text-[13px]">
          <Gift /> Pasar a deseos
        </PillButton>
      </DialogTrigger>
      <DialogContent className="gap-0 rounded-[24px] p-0 sm:max-w-[440px]">
        <form onSubmit={submit}>
          <div className="px-6 pt-6 sm:px-7 sm:pt-7">
            <DialogTitle className="pr-6 text-[20px] leading-snug font-bold tracking-[-0.02em] text-balance">Pasar «{release.title}» a deseos</DialogTitle>
            <DialogDescription className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground text-pretty">
              Saldrá del calendario y aparecerá en la sección que elijas, lista para que te lo regalen. Luego puedes completarlo desde su página.
            </DialogDescription>
          </div>
          <div className="grid gap-1.5 px-6 pt-5 pb-6 sm:px-7">
            <label htmlFor={`${id}-section`} className="text-[14px] font-medium">
              Sección
            </label>
            <select id={`${id}-section`} value={collectionId} onChange={(e) => setCollectionId(e.target.value)} className={selectClass}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 border-t border-border px-6 py-4 sm:px-7">
            <PillButton variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </PillButton>
            <PillButton type="submit" className="h-11 px-5">
              Pasar a deseos <ArrowRight />
            </PillButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
