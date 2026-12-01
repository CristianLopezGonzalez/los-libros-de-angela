import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"

import { COVERS } from "@/lib/covers"
import { BookCover } from "@/components/common/book-cover"
import { useScrollEffects } from "@/hooks/use-scroll-effects"

const FAN = [
  { cover: "una-corte-de-armonia-rota", rotate: -14, x: "-27%", y: "6%", depth: 60 },
  { cover: "una-corte-de-hielo-y-estrellas", rotate: 13, x: "27%", y: "4%", depth: 110 },
  { cover: "zodiac-academy-2-despiadados", rotate: -2, x: "0%", y: "-4%", depth: 160 },
]

function FanCover({ index }: { index: number }) {
  const reduce = useReducedMotion()
  const scrollLinked = useScrollEffects()
  const { scrollY } = useScroll()
  const f = FAN[index]
  // al bajar, cada portada sube a distinta velocidad (profundidad) y el abanico se abre
  const y = useTransform(scrollY, [0, 700], [0, -f.depth])
  const spread = useTransform(scrollY, [0, 700], [0, f.rotate * 0.6])
  return (
    // posición fija (CSS) > entrada (Motion) > paralaje con el scroll (Motion)
    <div
      className="absolute w-[44%] -translate-x-1/2 -translate-y-1/2"
      style={{ left: `calc(50% + ${f.x})`, top: `calc(50% + ${f.y})` }}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 80, rotate: 0 }}
        animate={{ opacity: 1, y: 0, rotate: f.rotate }}
        transition={{ type: "spring", visualDuration: 0.8, bounce: 0.22, delay: 0.55 + index * 0.1, opacity: { duration: 0.3, delay: 0.55 + index * 0.1 } }}
      >
        <motion.div style={scrollLinked ? { y, rotate: spread } : undefined}>
          <BookCover cover={COVERS.find((c) => c.slug === f.cover)!} width="100%" eager />
        </motion.div>
      </motion.div>
    </div>
  )
}

/** Abanico de tres portadas junto al titular; con ratón, cada una sube a distinta velocidad al hacer scroll. */
export function HeroCovers() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto aspect-[5/4] w-[min(72vw,340px)] min-[1600px]:w-[clamp(320px,24vw,480px)]"
    >
      {FAN.map((f, i) => (
        <FanCover key={f.cover} index={i} />
      ))}
    </div>
  )
}
