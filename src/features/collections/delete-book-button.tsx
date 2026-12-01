import { Trash2 } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { PillButton } from "@/components/common/pill-button"
import type { Book } from "@/lib/data"
import { deleteBook } from "@/lib/remote-store"

const RESERVED = "No se puede borrar porque alguien ya lo ha reservado."

/**
 * Borrar un libro (solo Angela). Decidido el 30-11-2026: si otra persona lo ha reservado,
 * no se deja borrar y se le dice que está reservado (lo comprueba la base de datos, porque Angela
 * no puede ver las reservas). Si la reserva es suya, se borra con ella.
 */
export function DeleteBookButton({ book, backTo }: { book: Book; backTo: string }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  async function remove() {
    setBusy(true)
    const result = await deleteBook(book.id)
    setBusy(false)
    if (result === "reserved") return toast.error(RESERVED)
    if (result === "error") return toast.error("No se ha podido borrar. Revisa la conexión y vuelve a probar.")
    navigate(backTo, { replace: true })
    toast.success(`«${book.title}» se ha borrado`)
  }

  return (
    <ConfirmDialog
      trigger={
        <PillButton variant="ghost" disabled={busy}>
          <Trash2 /> {busy ? "Borrando…" : "Borrar"}
        </PillButton>
      }
      title="¿Borrar este libro?"
      description={`«${book.title}» desaparecerá de tu lista de deseos. No se puede deshacer.`}
      confirmLabel="Borrar"
      destructive
      onConfirm={() => void remove()}
    />
  )
}
