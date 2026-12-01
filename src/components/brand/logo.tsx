import { cn } from "@/lib/utils"

/**
 * Logo de «Los libros de Angela»: un libro abierto con alas (elegido el 01-12-2026).
 * Original en branding/alas.svg; los PNG de public/ se exportan desde ahí.
 */
export function Logo({ className }: { className?: string }) {
  return <img src="/logo-192.png" alt="" width={192} height={192} draggable={false} className={cn("size-8 shrink-0 select-none", className)} />
}
