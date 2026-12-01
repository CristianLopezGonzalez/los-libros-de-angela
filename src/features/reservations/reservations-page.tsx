import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import { PageHeader } from "@/components/common/page-header"
import { useCategories } from "@/lib/categories"
import { useBooks } from "@/lib/data"
import { useReservationRules } from "@/lib/reservations"
import { ReservationCard } from "@/features/reservations/reservation-card"

/** Mis reservas: los libros que ha reservado la persona, con opción de cancelar. */
export function ReservationsPage() {
  const [books] = useBooks()
  const categories = useCategories()
  const { mine, cancel, isAngela } = useReservationRules()
  const reduce = useReducedMotion()

  const items = mine.flatMap((r) => {
    const book = books.find((b) => b.id === r.bookId)
    return book ? [{ reservation: r, book, collection: categories.find((c) => c.id === book.collectionId) }] : []
  })

  return (
    <article className="max-w-[760px] pb-10">
      <PageHeader
        title="Mis reservas"
        intro={isAngela ? "Los libros que te has reservado tú." : "Los libros que has reservado para regalarle a Angela. Ella no los ve."}
      />
      {items.length === 0 ? (
        <div className="mt-10 rounded-[20px] border border-dashed border-border px-6 py-12 text-center">
          <h2 className="text-[18px] font-semibold tracking-[-0.01em]">Todavía no has reservado ningún libro</h2>
          <p className="mx-auto mt-2 max-w-[44ch] text-[15px] leading-relaxed text-muted-foreground text-pretty">
            Elige uno en las colecciones del menú. Cuando lo reserves, aparecerá aquí y nadie más podrá comprarlo.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link to="/" className="inline-flex h-10 items-center rounded-full px-4 text-[14px] font-medium text-muted-foreground transition-colors duration-150 ease-out hover:bg-foreground/[0.06] hover:text-foreground">
              Ir al inicio
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-border border-y border-border">
          <AnimatePresence initial={false}>
            {items.map(({ reservation, book, collection }) => (
              <motion.li
                key={reservation.id}
                layout={!reduce}
                exit={reduce ? undefined : { opacity: 0, height: 0, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
                className="overflow-hidden"
              >
                <ReservationCard
                  book={book}
                  collection={collection}
                  reservedAt={reservation.reservedAt}
                  onCancel={() => {
                    cancel(book.id)
                    toast.success("Reserva cancelada", { description: `«${book.title}» vuelve a estar disponible.` })
                  }}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </article>
  )
}
