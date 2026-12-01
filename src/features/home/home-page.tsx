import { Closing } from "@/features/home/closing-marquee"
import { Collections } from "@/features/home/collection-rows"
import { Collage } from "@/features/home/covers-collage"
import { Hero } from "@/features/home/hero"
import { Statement } from "@/features/home/statement"

/** Página de inicio: titular, colecciones deslizantes, frase de Angela, collage y cinta final. */
export function HomePage() {
  return (
    <>
      <Hero />
      <Collections />
      <Statement />
      <Collage />
      <Closing />
    </>
  )
}
