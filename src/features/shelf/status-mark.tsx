import { Check, Play, X, type LucideIcon } from "lucide-react"

import type { ReadingStatus } from "@/lib/data"
import { cn } from "@/lib/utils"

/**
 * Marca de estado: punto de color con un icono dentro, para que se entienda sin aprenderse los colores.
 * «Pendiente» no lleva marca (es lo más común y así la estantería no se llena de ruido).
 */
const MARKS: Partial<Record<ReadingStatus, { Icon: LucideIcon; className: string }>> = {
  leyendo: { Icon: Play, className: "bg-primary text-primary-foreground" },
  leido: { Icon: Check, className: "bg-emerald-600 text-white" },
  abandonado: { Icon: X, className: "bg-zinc-500 text-white" },
}

export function StatusMark({ status, size = "md", className }: { status: ReadingStatus; size?: "sm" | "md"; className?: string }) {
  const mark = MARKS[status]
  if (!mark) return null
  const { Icon } = mark
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full ring-2 ring-background",
        size === "md" ? "size-6 [&_svg]:size-3.5" : "size-4 ring-0 [&_svg]:size-2.5",
        mark.className,
        className,
      )}
    >
      <Icon strokeWidth={3} className={status === "leyendo" ? "translate-x-[0.5px] fill-current" : undefined} />
    </span>
  )
}

/** Hueco del mismo tamaño para «Pendiente» en la leyenda (círculo vacío). */
export function EmptyMark() {
  return <span aria-hidden="true" className="size-4 shrink-0 rounded-full border-2 border-foreground/30" />
}

