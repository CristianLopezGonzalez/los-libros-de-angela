import { BookmarkX } from "lucide-react"
import { Link } from "react-router-dom"

import { BookCover } from "@/components/common/book-cover"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { PillButton } from "@/components/common/pill-button"
import type { Category } from "@/lib/categories"
import type { Book } from "@/lib/data"

const dateFmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" })

type ReservationCardProps = { book: Book; collection: Category | undefined; reservedAt: string; onCancel: () => void }

/** Una reserva: portada, colección, fecha y botón para cancelarla. El título abre la ficha del libro. */
export function ReservationCard({ book, collection, reservedAt, onCancel }: ReservationCardProps) {
  const detailUrl = collection ? `/coleccion/${collection.slug}/${book.id}` : undefined
  return (
    <div className="flex gap-4 py-5 sm:gap-5">
      {book.photos[0] ? (
        <BookCover cover={{ slug: book.photos[0], title: book.title }} width="clamp(72px, 12vw, 84px)" decorative className="shadow-[0_6px_16px_rgb(0_0_0/0.16)]" />
      ) : (
        <span className="aspect-[2/3] w-[72px] shrink-0 rounded-[3px_6px_6px_3px] bg-foreground/[0.06] sm:w-[84px]" />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="text-[17px] leading-snug font-semibold tracking-[-0.01em] text-balance">
          {detailUrl ? (
            <Link to={detailUrl} className="underline-offset-4 hover:underline">
              {book.title}
            </Link>
          ) : (
            book.title
          )}
        </h2>
        <p className="mt-1 text-[14px] text-muted-foreground">
          {book.author}
          {collection && ` · ${collection.label}`}
        </p>
        <p className="mt-1 text-[14px] text-muted-foreground">Reservado el {dateFmt.format(new Date(reservedAt))}</p>
        {book.ownedAt && (
          <p className="mt-2 inline-flex w-fit rounded-full bg-amber-500/12 px-3 py-1 text-[13px] font-medium text-amber-700 dark:text-amber-300">
            Angela ya lo tiene en su estantería
          </p>
        )}
        <div className="mt-auto pt-3">
          <ConfirmDialog
            trigger={
              <PillButton variant="ghost" className="-ml-3 h-9">
                <BookmarkX /> Cancelar reserva
              </PillButton>
            }
            title="¿Cancelar la reserva?"
            description={`«${book.title}» volverá a estar disponible y otra persona podrá reservarlo para regalárselo a Angela.`}
            confirmLabel="Cancelar reserva"
            cancelLabel="Mantener reserva"
            onConfirm={onCancel}
          />
        </div>
      </div>
    </div>
  )
}
