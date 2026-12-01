import { cn } from "@/lib/utils"
import type { Reading } from "@/lib/data"
import { percentOf } from "@/lib/reading"

/** Barra de progreso de un solo tono sobre su pista. */
export function ProgressMeter({ reading, className }: { reading: Reading; className?: string }) {
  const pct = percentOf(reading)
  if (pct === null) return null
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label="Progreso de lectura"
      className={cn("h-2 overflow-hidden rounded-full bg-foreground/[0.12]", className)}
    >
      <div className="h-full rounded-full bg-primary transition-[width] duration-300 ease-(--ease-out) motion-reduce:transition-none" style={{ width: `${pct}%` }} />
    </div>
  )
}
