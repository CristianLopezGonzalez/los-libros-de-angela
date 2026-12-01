import { useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

/**
 * Logo de «Los libros de Angela».
 * TEMPORAL: tres propuestas (A, B, C) con un selector para elegir viéndolas en la app.
 * Cuando el usuario elija, se deja solo la ganadora y se borran el selector y las demás.
 */
export type LogoVariant = "a" | "b" | "c"

export const LOGO_VARIANTS: { value: LogoVariant; label: string }[] = [
  { value: "a", label: "A · Libro abierto" },
  { value: "b", label: "B · Lomos en A" },
  { value: "c", label: "C · A con marcapáginas" },
]

const KEY = "logo-variante"
const listeners = new Set<() => void>()
const read = (): LogoVariant => {
  const v = localStorage.getItem(KEY)
  return v === "b" || v === "c" ? v : "a"
}
export function setLogoVariant(v: LogoVariant) {
  localStorage.setItem(KEY, v)
  listeners.forEach((l) => l())
}
export const useLogoVariant = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    read,
  )

/** Solo el símbolo, en `currentColor`. */
export function LogoGlyph({ variant, className }: { variant: LogoVariant; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {variant === "a" && (
        <>
          {/* Libro abierto y un corazón que sale del lomo: los deseos. */}
          <path strokeWidth="1.9" d="M12 9.3C9.6 8 6.4 7.8 3.5 8.6v11.1c2.9-.8 6.1-.6 8.5.7 2.4-1.3 5.6-1.5 8.5-.7V8.6c-2.9-.8-6.1-.6-8.5.7Z" />
          <path strokeWidth="1.9" d="M12 9.3v11.1" />
          <path fill="currentColor" stroke="none" d="M12 7.1c-1.9-1.2-2.7-2.1-2.7-3.1a1.35 1.35 0 0 1 2.7-.45 1.35 1.35 0 0 1 2.7.45c0 1-.8 1.9-2.7 3.1Z" />
        </>
      )}
      {variant === "b" && (
        <>
          {/* Dos lomos apoyados forman la «A»; la banda es el travesaño; abajo, la balda. */}
          <rect x="6.3" y="4.2" width="2.8" height="16" rx="0.7" fill="currentColor" stroke="none" transform="rotate(18 7.7 20.2)" />
          <rect x="14.9" y="4.2" width="2.8" height="16" rx="0.7" fill="currentColor" stroke="none" transform="rotate(-18 16.3 20.2)" />
          <rect x="8.4" y="13" width="7.2" height="1.7" rx="0.6" fill="currentColor" stroke="none" />
          <rect x="3" y="20.6" width="18" height="1.6" rx="0.8" fill="currentColor" stroke="none" />
        </>
      )}
      {variant === "c" && (
        <>
          {/* Una «A» cuyo travesaño suelta una cinta de marcapáginas. */}
          <path strokeWidth="2.3" d="M5 20 12 3.8 19 20" />
          <path strokeWidth="2.1" d="M8.3 13.6h7.4" />
          <path fill="currentColor" stroke="none" d="M10.7 13.6h2.6v8.2L12 20.4l-1.3 1.4Z" />
        </>
      )}
    </svg>
  )
}

/** El símbolo dentro de su baldosa de color (menú, icono de la app). */
export function LogoTile({ variant, className }: { variant: LogoVariant; className?: string }) {
  return (
    <span className={cn("grid size-8 shrink-0 place-items-center rounded-[9px] bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.15)]", className)}>
      <LogoGlyph variant={variant} className="size-[20px]" />
    </span>
  )
}

/** TEMPORAL: selector flotante para comparar los tres logos. */
export function LogoVariantSwitcher() {
  const current = useLogoVariant()
  return (
    <div role="radiogroup" aria-label="Probar logo" className="fixed bottom-4 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-1 rounded-full bg-foreground/90 p-1 text-background shadow-lg backdrop-blur">
      <span className="px-2.5 text-[12px] font-medium opacity-70">Logo</span>
      {LOGO_VARIANTS.map((v) => (
        <button
          key={v.value}
          type="button"
          role="radio"
          aria-checked={current === v.value}
          title={v.label}
          onClick={() => setLogoVariant(v.value)}
          className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-semibold transition-colors", current === v.value ? "bg-background text-foreground" : "hover:bg-background/15")}
        >
          <LogoGlyph variant={v.value} className="size-4" />
          {v.value.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
