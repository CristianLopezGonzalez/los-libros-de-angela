import { ExternalLink, Link2 } from "lucide-react"

import { storeOf } from "@/lib/stores"
import { cn } from "@/lib/utils"

/** Botón a una tienda con su logo (Amazon, Casa del Libro) o un icono de enlace si es otra web. */
export function StoreLink({ url, compact = false }: { url: string; compact?: boolean }) {
  const store = storeOf(url)
  // Solo enlaces http/https: nunca se pinta un «javascript:» u otro esquema aunque llegara a guardarse.
  if (!store) return null
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full bg-foreground/[0.06] pr-4 pl-1.5 font-medium transition-colors duration-150 ease-out hover:bg-foreground/[0.1]",
        compact ? "h-9 gap-2 pr-3 pl-1 text-[13px]" : "h-11 text-[14px]",
      )}
    >
      {store.logo ? (
        <img src={store.logo} alt="" width={32} height={32} className={cn("rounded-full", compact ? "size-7" : "size-8")} />
      ) : (
        <span className={cn("grid place-items-center rounded-full bg-background text-muted-foreground", compact ? "size-7" : "size-8")}>
          <Link2 className="size-4" />
        </span>
      )}
      Ver en {store.name} <ExternalLink className="size-4 text-muted-foreground" />
      <span className="sr-only">(se abre en una pestaña nueva)</span>
    </a>
  )
}
