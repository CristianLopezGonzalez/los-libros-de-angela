import { BookmarkCheck, BookmarkPlus } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { PillButton } from "@/components/common/pill-button"
import type { Book } from "@/lib/data"
import { useReservationRules } from "@/lib/reservations"

const UNAVAILABLE = "Este libro no está disponible ahora mismo."

/**
 * Botón de reservar de la ficha, según el estado del libro y quién mira.
 * Angela ve el mismo botón aunque el libro esté reservado: solo al intentarlo recibe un aviso neutro.
 */
export function ReserveAction({ book }: { book: Book }) {
  const navigate = useNavigate()
  const { isAngela, statusOf, visibleStatusOf, reserve, cancel } = useReservationRules()
  const status = visibleStatusOf(book.id)

  async function confirmReserve() {
    const result = await reserve(book.id)
    if (result === "unavailable") return toast(UNAVAILABLE)
    if (result === "error") return toast.error("No se ha podido reservar. Revisa la conexión y vuelve a probar.")
    toast.success("Libro reservado", {
      description: "Lo tienes en «Mis reservas».",
      action: { label: "Ver", onClick: () => navigate("/mis-reservas") },
    })
  }

  if (status === "mine") {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2.5 text-[14px] font-medium text-primary">
          <BookmarkCheck className="size-4" /> Lo has reservado tú
        </p>
        <ConfirmDialog
          trigger={<PillButton variant="ghost">Cancelar reserva</PillButton>}
          title="¿Cancelar la reserva?"
          description={`«${book.title}» volverá a estar disponible y otra persona podrá reservarlo.`}
          confirmLabel="Cancelar reserva"
          cancelLabel="Mantener reserva"
          onConfirm={async () => {
            if (await cancel(book.id)) toast.success("Reserva cancelada")
            else toast.error("No se ha podido cancelar. Vuelve a probar.")
          }}
        />
      </div>
    )
  }

  if (status === "taken") {
    return <p className="text-[15px] leading-relaxed text-muted-foreground">Otra persona ya lo ha reservado para regalárselo a Angela.</p>
  }

  const button = (
    <PillButton className="h-12 px-6 text-[15px]">
      <BookmarkPlus /> Reservar este libro
    </PillButton>
  )

  // Angela intentando reservar un libro que ya tiene alguien: aviso neutro, sin abrir la confirmación.
  if (isAngela && statusOf(book.id) === "taken") {
    return <PillButton className="h-12 px-6 text-[15px]" onClick={() => toast(UNAVAILABLE)}><BookmarkPlus /> Reservar este libro</PillButton>
  }

  return (
    <ConfirmDialog
      trigger={button}
      title={`¿Reservar «${book.title}»?`}
      description={
        isAngela
          ? "Quedará reservado para ti y nadie más podrá elegirlo."
          : "Nadie más podrá reservarlo y Angela no sabrá que lo has reservado tú. Recuerda comprar esta misma edición."
      }
      confirmLabel="Reservar"
      onConfirm={() => void confirmReserve()}
    />
  )
}
