import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from "motion/react"
import { useRef } from "react"

import { useCategories, type Category } from "@/lib/categories"

function CollectionRow({ category, index }: { category: Category; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  // pares: entran por la derecha y salen por la izquierda; impares: al revés
  const fromRight = index % 2 === 0
  const x = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    fromRight ? ["70vw", "0vw", "-45vw"] : ["-70vw", "0vw", "45vw"],
  )
  const fill = useTransform(scrollYProgress, [0.2, 0.5], [130, -30])
  const clipPath = useMotionTemplate`inset(${fill}% -2% -30% -2%)`

  return (
    <div ref={ref} className={`flex py-[0.6vw] ${fromRight ? "justify-start" : "justify-end"}`}>
      <motion.p
        style={reduce ? undefined : { x }}
        className="relative w-max shrink-0 px-[4vw] text-[clamp(54px,9.5vw,150px)] leading-none font-extrabold tracking-[-0.045em] whitespace-nowrap"
      >
        <span className="text-transparent [-webkit-text-stroke:1.5px_var(--foreground)]">{category.label}</span>
        <motion.span
          aria-hidden="true"
          className="absolute inset-y-0 left-[4vw] text-primary [-webkit-text-stroke:1.5px_var(--primary)]"
          style={reduce ? undefined : { clipPath }}
        >
          {category.label}
        </motion.span>
      </motion.p>
    </div>
  )
}

/** Las colecciones en letras gigantes que entran por lados alternos y se rellenan al cruzar la pantalla. */
export function Collections() {
  const categories = useCategories()
  return (
    <section id="colecciones" aria-label="Colecciones" className="-mx-5 scroll-mt-10 overflow-clip py-[14vh] md:-mx-10 lg:-mx-14">
      {categories.map((c, i) => (
        <CollectionRow key={c.id} category={c} index={i} />
      ))}
    </section>
  )
}
