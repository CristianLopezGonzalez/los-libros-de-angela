import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react"
import { useRef, type CSSProperties } from "react"

import { useScrollEffects } from "@/hooks/use-scroll-effects"
import { useCategories, type Category } from "@/lib/categories"

const textClass = "text-[clamp(54px,9.5vw,150px)] leading-none font-extrabold tracking-[-0.045em] whitespace-nowrap"
const outline = "text-transparent [-webkit-text-stroke:1.5px_var(--foreground)]"

/** Con ratón: la palabra entra por un lado, cruza y se rellena de color al ritmo del scroll. */
function ScrollRow({ category, index }: { category: Category; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  // pares: entran por la derecha y salen por la izquierda; impares: al revés
  const fromRight = index % 2 === 0
  const x = useTransform(scrollYProgress, [0, 0.5, 1], fromRight ? ["70vw", "0vw", "-45vw"] : ["-70vw", "0vw", "45vw"])
  const fill = useTransform(scrollYProgress, [0.2, 0.5], [130, -30])
  const clipPath = useMotionTemplate`inset(${fill}% -2% -30% -2%)`

  return (
    <div ref={ref} className={`flex py-[0.6vw] ${fromRight ? "justify-start" : "justify-end"}`}>
      <motion.p style={{ x }} className={`relative w-max shrink-0 px-[4vw] ${textClass}`}>
        <span className={outline}>{category.label}</span>
        <motion.span aria-hidden="true" className="absolute inset-y-0 left-[4vw] text-primary [-webkit-text-stroke:1.5px_var(--primary)]" style={{ clipPath }}>
          {category.label}
        </motion.span>
      </motion.p>
    </div>
  )
}

/**
 * En pantallas táctiles: cada colección es una cinta que se desliza sola (como la del final),
 * alternando el sentido y el estilo (contorno / relleno de color). Sin depender del scroll.
 */
function LoopRow({ category, index }: { category: Category; index: number }) {
  const even = index % 2 === 0
  const copy = (key: string) => (
    <span key={key} className={`px-[0.25em] ${even ? outline : "text-primary"}`}>
      {category.label}
    </span>
  )
  return (
    <div className="overflow-clip py-[0.6vw]">
      <p className="sr-only">{category.label}</p>
      <div
        aria-hidden="true"
        className={`flex w-max ${textClass} ${even ? "marquee" : "marquee-reverse"}`}
        style={{ "--marquee-duration": `${26 + index * 4}s` } as CSSProperties}
      >
        {["a", "b", "c", "d"].map(copy)}
      </div>
    </div>
  )
}

/** Las colecciones en letras gigantes. */
export function Collections() {
  const categories = useCategories()
  const scrollLinked = useScrollEffects()
  const Row = scrollLinked ? ScrollRow : LoopRow
  return (
    <section id="colecciones" aria-label="Colecciones" className="-mx-5 scroll-mt-10 overflow-clip py-[14vh] md:-mx-10 lg:-mx-14">
      {categories.map((c, i) => (
        <Row key={c.id} category={c} index={i} />
      ))}
    </section>
  )
}
