import type { ReactNode } from "react"
import { Link } from "react-router-dom"

import { LogoGlyph, LogoVariantSwitcher, useLogoVariant } from "@/components/brand/logo"
import { Toaster } from "@/components/ui/sonner"
import { DriftingCovers } from "@/features/auth/drifting-covers"

type AuthLayoutProps = { title: string; intro?: ReactNode; children: ReactNode }

/**
 * Pantallas de acceso (entrar, recuperar contraseña, crear contraseña).
 * A la izquierda, el mismo mundo que el inicio y el pie: portadas deslizándose en diagonal y el nombre sobre fondo oscuro.
 * En el móvil ese bloque se queda arriba, más pequeño, y el formulario debajo.
 */
export function AuthLayout({ title, intro, children }: AuthLayoutProps) {
  const logo = useLogoVariant()
  return (
    <>
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <section aria-hidden="true" className="relative flex min-h-[240px] flex-col justify-between overflow-hidden bg-(--footer-bg) px-6 pt-8 pb-8 text-white lg:min-h-0 lg:px-14 lg:py-12">
        <DriftingCovers />
        <span className="relative grid size-12 place-items-center rounded-[14px] bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_8px_24px_rgb(0_0_0/0.35)] lg:size-16 lg:rounded-[18px]">
          <LogoGlyph variant={logo} className="size-7 lg:size-9" />
        </span>
        <p className="relative mt-auto font-heading text-[clamp(36px,10vw,44px)] leading-[0.95] font-extrabold tracking-[-0.045em] lg:hidden">
          Los libros <span className="text-(--brand-dark)">de Angela</span>
        </p>
        <p className="relative mt-auto hidden font-heading text-[clamp(44px,5.2vw,84px)] leading-[0.95] font-extrabold tracking-[-0.045em] lg:block">
          Los libros
          <br />
          <span className="text-(--brand-dark)">de Angela</span>
        </p>
      </section>

      <main className="flex items-center justify-center px-5 py-10 sm:px-10 lg:py-16">
        <div className="w-full max-w-[400px]">
          <h1 className="font-heading text-[clamp(30px,4vw,40px)] leading-[1.05] font-extrabold tracking-[-0.035em] text-balance">{title}</h1>
          {intro && <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground text-pretty">{intro}</p>}
          <div className="mt-8">{children}</div>
          <nav aria-label="Información" className="mt-12 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
            <Link to="/preguntas-frecuentes" className="underline-offset-4 hover:text-foreground hover:underline">
              Preguntas frecuentes
            </Link>
            <Link to="/privacidad" className="underline-offset-4 hover:text-foreground hover:underline">
              Privacidad
            </Link>
            <Link to="/condiciones-de-uso" className="underline-offset-4 hover:text-foreground hover:underline">
              Condiciones de uso
            </Link>
          </nav>
        </div>
      </main>
    </div>
    {/* Fuera de la cuadrícula: si no, ocuparía una fila más. */}
    <Toaster />
      {/* TEMPORAL: elegir logo */}
      <LogoVariantSwitcher />
    </>
  )
}
