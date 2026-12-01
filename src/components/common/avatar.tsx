import { initials } from "@/lib/data"
import { cn } from "@/lib/utils"

type AvatarProps = { name: string; photo: string | null; className?: string }

/** Foto de perfil o, si no hay, las iniciales del nombre. */
export function Avatar({ name, photo, className }: AvatarProps) {
  return (
    <span className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary/12 font-semibold text-primary", className)}>
      {photo ? <img src={photo} alt="" className="size-full object-cover" /> : initials(name) || "?"}
    </span>
  )
}
