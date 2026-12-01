import { ChevronRight } from "lucide-react"
import { Link } from "react-router-dom"

import { Group } from "@/components/common/settings-group"
import { useReservationRules } from "@/lib/reservations"

/** Acceso a «Mis reservas» con el número de libros reservados. */
export function ReservationsLink() {
  const n = useReservationRules().mine.length
  return (
    <Group title="Reservas" id="ajustes-reservas">
      <Link to="/mis-reservas" className="group flex items-center justify-between gap-4 rounded-[20px] px-5 py-4 transition-colors duration-150 ease-out hover:bg-foreground/[0.03] sm:px-6">
        <span>
          <span className="block text-[16px] font-semibold tracking-[-0.01em]">Mis reservas</span>
          <span className="mt-1 block text-[14px] text-muted-foreground">
            {n === 0 ? "Todavía no has reservado ningún libro." : n === 1 ? "Tienes 1 libro reservado." : `Tienes ${n} libros reservados.`}
          </span>
        </span>
        <ChevronRight className="size-5 text-muted-foreground transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
      </Link>
    </Group>
  )
}
