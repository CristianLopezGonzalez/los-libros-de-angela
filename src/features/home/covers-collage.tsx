import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react"
import { useRef } from "react"

import { BookCover } from "@/components/common/book-cover"
import { COVERS, type CoverImage } from "@/lib/covers"

type CoverRowProps = { progress: MotionValue<number>; toLeft: boolean; covers: CoverImage[] }

/** Una fila del collage. Las portadas van dos veces para que la fila no se quede corta al desplazarse. */
function CoverRow({ progress, toLeft, covers }: CoverRowProps) {
  const x = useTransform(progress, [0, 1], toLeft ? ["0%", "-30%"] : ["-30%", "0%"])
  return (
    <motion.div style={{ x }} className="flex w-max items-start gap-[clamp(16px,2vw,28px)]">
      {["a", "b"].flatMap((pass) => covers.map((cover) => <BookCover key={`${pass}-${cover.slug}`} cover={cover} />))}
    </motion.div>
  )
}

const HALF = Math.ceil(COVERS.length / 2)

/** Collage inclinado: dos filas de portadas que se mueven en sentidos opuestos con el scroll. */
export function Collage() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const still = useTransform(scrollYProgress, () => 0.5)
  const progress = reduce ? still : scrollYProgress
  return (
    <section ref={ref} aria-label="Portadas" className="-mx-5 overflow-clip py-[10vh] md:-mx-10 lg:-mx-14">
      <div className="flex -rotate-[7deg] scale-110 flex-col gap-[clamp(16px,2vw,28px)]">
        <CoverRow progress={progress} toLeft covers={COVERS.slice(0, HALF)} />
        <CoverRow progress={progress} toLeft={false} covers={COVERS.slice(HALF)} />
      </div>
    </section>
  )
}
