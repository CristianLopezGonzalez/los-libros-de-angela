import { useCallback, useMemo } from "react"

import { useAuth } from "@/lib/auth"
import { cancelReservation, reserveBook, useReservationsList, type ReserveResult } from "@/lib/remote-lists"

/** Estado real de un libro para quien lo mira. */
export type BookStatus = "available" | "mine" | "taken"
export type { ReserveResult }

/**
 * Reglas de las reservas en un único sitio (y la base de datos las hace cumplir):
 * - Un libro solo puede tener una reserva.
 * - Angela nunca ve qué está reservado: la base de datos solo le da las suyas, así que para ella
 *   todo lo demás aparece «disponible» y solo si intenta reservarlo recibe «no disponible».
 */
export function useReservationRules() {
  const auth = useAuth()
  const reservations = useReservationsList()
  const session = auth.status === "signedIn" ? auth.session : null
  const userId = session?.userId ?? ""
  const isAngela = session?.viewer === "angela"
  const viewer = isAngela ? "angela" : "familia"

  const byBook = useMemo(() => new Map(reservations.map((r) => [r.bookId, r])), [reservations])

  const statusOf = useCallback(
    (bookId: string): BookStatus => {
      const r = byBook.get(bookId)
      if (!r) return "available"
      return r.userId === userId ? "mine" : "taken"
    },
    [byBook, userId],
  )

  /** Lo que se enseña. Para Angela coincide con el real: la base de datos no le deja ver las reservas de otros. */
  const visibleStatusOf = useCallback(
    (bookId: string): BookStatus => {
      const status = statusOf(bookId)
      return isAngela && status === "taken" ? "available" : status
    },
    [statusOf, isAngela],
  )

  const reserve = useCallback((bookId: string): Promise<ReserveResult> => reserveBook(bookId), [])
  const cancel = useCallback((bookId: string) => cancelReservation(bookId), [])

  const mine = useMemo(() => reservations.filter((r) => r.userId === userId), [reservations, userId])

  return { viewer, isAngela, userId, statusOf, visibleStatusOf, reserve, cancel, mine, reservations }
}
