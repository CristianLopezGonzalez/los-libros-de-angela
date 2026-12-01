import { Link } from "react-router-dom"

import type { AppMode } from "@/lib/app-mode"

const LINKS = [
  { to: "/preguntas-frecuentes", label: "Preguntas frecuentes" },
  { to: "/condiciones-de-uso", label: "Condiciones de uso" },
  { to: "/privacidad", label: "Privacidad" },
  { to: "/cookies", label: "Cookies" },
]

/**
 * Footer negro a todo el ancho de la ventana. En ordenador el menú flotante queda
 * por encima; el texto se desplaza para alinearse con el contenido de la página.
 */
const YEAR = new Date().getFullYear()

/** Footer negro a todo el ancho, con enlaces a las páginas informativas. */
export function SiteFooter({ mode = "deseos" }: { mode?: AppMode }) {
  return (
    <footer className="w-full basis-full bg-(--footer-bg) px-5 pt-14 pb-8 text-white transition-[padding] duration-[260ms] ease-(--ease-out) md:pr-10 md:pl-[calc(var(--sidebar-width)+2.5rem)] md:pt-20 md:peer-data-[state=collapsed]:pl-[calc(var(--sidebar-width-icon)+3.5rem)] lg:pr-14 lg:pl-[calc(var(--sidebar-width)+3.5rem)] lg:peer-data-[state=collapsed]:pl-[calc(var(--sidebar-width-icon)+4.5rem)] motion-reduce:transition-none">
      <p className="font-heading text-[clamp(36px,6vw,88px)] leading-[0.95] font-extrabold tracking-[-0.045em] text-balance">
        Los libros <span className="text-(--brand-dark)">de Angela</span>
      </p>
      <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-white/70 text-pretty">
        {mode === "estanteria"
          ? "Tu diario de lecturas: lo que tienes, lo que estás leyendo y lo que te espera en la balda."
          : "Una lista de deseos para regalarle libros sin estropear la sorpresa."}
      </p>
      <nav aria-label="Información" className="mt-10">
        <ul className="flex flex-wrap gap-x-7 gap-y-3 text-[15px]">
          {LINKS.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className="text-white/80 underline-offset-4 transition-colors duration-150 ease-out hover:text-white hover:underline"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-5 text-[13px] text-white/55">
        <span>Hecho para Angela</span>
        <span className="tabular-nums">{YEAR}</span>
      </div>
    </footer>
  )
}
