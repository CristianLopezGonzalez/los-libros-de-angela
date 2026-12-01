import { coverSrc, type CoverImage } from "@/lib/covers"
import { cn } from "@/lib/utils"

type BookCoverProps = {
  cover: CoverImage
  /** Ancho CSS; el alto sale de la proporción 2:3. */
  width?: string
  /** Cargar ya (portadas visibles al entrar) en lugar de esperar a que aparezcan. */
  eager?: boolean
  /** La portada acompaña a un título ya visible: el lector de pantalla no la repite. */
  decorative?: boolean
  className?: string
}

/** Portada de un libro (portada decorativa de Supabase o foto subida) con sombra y esquinas de libro. */
export function BookCover({ cover, width = "clamp(120px, 15vw, 200px)", eager = false, decorative = false, className }: BookCoverProps) {
  return (
    <img
      src={coverSrc(cover.slug)}
      alt={decorative ? "" : cover.title}
      width={480}
      height={720}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={cn(
        "aspect-[2/3] shrink-0 rounded-[4px_8px_8px_4px] bg-foreground/5 object-cover shadow-[0_18px_40px_rgb(0_0_0/0.2),0_2px_6px_rgb(0_0_0/0.12)] select-none",
        className,
      )}
      style={{ width }}
    />
  )
}
