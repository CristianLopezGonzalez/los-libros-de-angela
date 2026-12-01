import { motion, useScroll, useTransform, type MotionValue } from "motion/react"
import { useRef, type CSSProperties, type RefObject } from "react"

import { BookCover } from "@/components/common/book-cover"
import { useScrollEffects } from "@/hooks/use-scroll-effects"
import { COVERS, type CoverImage } from "@/lib/covers"

const HALF = Math.ceil(COVERS.length / 2)
const ROWS = [
  { covers: COVERS.slice(0, HALF), toLeft: true },
  { covers: COVERS.slice(HALF), toLeft: false },
]
const rowClass = "flex w-max items-start gap-[clamp(16px,2vw,28px)]"

/** Las portadas dos veces: la fila nunca se queda corta y el bucle no da salto. */
const Covers = ({ covers }: { covers: CoverImage[] }) =>
  ["a", "b"].flatMap((pass) => covers.map((cover) => <BookCover key={`${pass}-${cover.slug}`} cover={cover} />))

/** Con ratón: cada fila se desplaza al ritmo del scroll. */
function ScrollRow({ progress, toLeft, covers }: { progress: MotionValue<number>; toLeft: boolean; covers: CoverImage[] }) {
  const x = useTransform(progress, [0, 1], toLeft ? ["0%", "-30%"] : ["-30%", "0%"])
  return (
    <motion.div style={{ x }} className={rowClass}>
      <Covers covers={covers} />
    </motion.div>
  )
}

function ScrollRows({ target }: { target: RefObject<HTMLElement | null> }) {
  const { scrollYProgress } = useScroll({ target, offset: ["start end", "end start"] })
  return ROWS.map((r) => <ScrollRow key={String(r.toLeft)} progress={scrollYProgress} {...r} />)
}

/** En pantallas táctiles: las filas se deslizan solas, en sentidos opuestos (CSS, sin depender del scroll). */
const LoopRows = () =>
  ROWS.map((r) => (
    <div key={String(r.toLeft)} className={`${rowClass} ${r.toLeft ? "marquee" : "marquee-reverse"}`} style={{ "--marquee-duration": "60s" } as CSSProperties}>
      <Covers covers={r.covers} />
    </div>
  ))

/** Collage inclinado: dos filas de portadas que se mueven en sentidos opuestos. */
export function Collage() {
  const ref = useRef<HTMLElement>(null)
  const scrollLinked = useScrollEffects()
  return (
    <section ref={ref} aria-label="Portadas" className="-mx-5 overflow-clip py-[10vh] md:-mx-10 lg:-mx-14">
      <div className="flex -rotate-[7deg] scale-110 flex-col gap-[clamp(16px,2vw,28px)]">{scrollLinked ? <ScrollRows target={ref} /> : <LoopRows />}</div>
    </section>
  )
}
