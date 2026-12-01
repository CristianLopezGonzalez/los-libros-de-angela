import { coverSrc } from "@/lib/covers"
import { cn } from "@/lib/utils"

type CoverGlowProps = {
  src: string | undefined
  className?: string
  /** Cómo se funde con la página: hacia el fondo, un velo suave o nada. */
  fade: "to-background" | "soft" | "none"
  /** Bordes que aparecen poco a poco (sin cortes rectos junto al menú ni arriba). */
  softEdges?: boolean
}

/** La portada difuminada como fondo de color: tiñe una cabecera con el color del libro. */
export function CoverGlow({ src, className, fade, softEdges = false }: CoverGlowProps) {
  if (!src) return null
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        softEdges && "[mask-image:linear-gradient(to_right,transparent,black_min(22%,240px)),linear-gradient(to_bottom,transparent,black_80px)] [mask-composite:intersect]",
      )}
    >
      <img src={coverSrc(src)} alt="" className={cn("absolute inset-0 size-full scale-125 object-cover blur-3xl saturate-150", className)} />
      {fade === "to-background" && <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/45 to-background" />}
      {fade === "soft" && <div className="absolute inset-0 bg-card/25" />}
    </div>
  )
}
