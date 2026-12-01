import {
  Book,
  BookHeart,
  BookMarked,
  BookOpen,
  Gem,
  Languages,
  Library,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

import { useCollections, type Collection } from "@/lib/data"

/** Iconos disponibles para las colecciones (se eligen en Administración). */
export const COLLECTION_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  book: { icon: Book, label: "Libro" },
  "book-open": { icon: BookOpen, label: "Libro abierto" },
  "book-marked": { icon: BookMarked, label: "Marcapáginas" },
  sparkles: { icon: Sparkles, label: "Destellos" },
  languages: { icon: Languages, label: "Idiomas" },
  "book-heart": { icon: BookHeart, label: "Corazón" },
  gem: { icon: Gem, label: "Joya" },
  library: { icon: Library, label: "Biblioteca" },
}

export type Category = Collection & { icon: string; Icon: LucideIcon }

/** Colecciones de Angela por tipo de edición, editables desde Administración. */
export function useCategories(): Category[] {
  const [collections] = useCollections()
  return collections.map((c) => ({ ...c, Icon: COLLECTION_ICONS[c.icon]?.icon ?? Book }))
}
