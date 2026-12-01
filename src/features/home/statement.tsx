import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react"
import { useRef } from "react"

const TEXT = "Estos son los libros que me haría ilusión recibir. Si me regalas uno, resérvalo: yo nunca sabré cuál es."
/** Palabras precalculadas fuera del render, cada una con su tramo del scroll (0–1). */
const WORDS = TEXT.split(" ").map((word, i, all) => ({
  id: `${i}-${word}`,
  word,
  range: [i / all.length, (i + 1) / all.length] as [number, number],
}))

type WordProps = { children: string; progress: MotionValue<number>; range: [number, number] }

function Word({ children, progress, range }: WordProps) {
  const opacity = useTransform(progress, range, [0.14, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {children}&nbsp;
    </motion.span>
  )
}

/** Frase de Angela que se enciende palabra a palabra al bajar. */
export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] })
  return (
    <section className="py-[14vh]">
      <p ref={ref} className="max-w-[22ch] text-[clamp(30px,4.6vw,68px)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
        {reduce
          ? TEXT
          : WORDS.map(({ id, word, range }) => (
              <Word key={id} progress={scrollYProgress} range={range}>
                {word}
              </Word>
            ))}
      </p>
    </section>
  )
}
