import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react"
import { useRef, type RefObject } from "react"

import { useScrollEffects } from "@/hooks/use-scroll-effects"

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

/** Con ratón: cada palabra se enciende al ritmo del scroll. */
function ScrollWords({ target }: { target: RefObject<HTMLParagraphElement | null> }) {
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.85", "end 0.45"] })
  return WORDS.map(({ id, word, range }) => (
    <Word key={id} progress={scrollYProgress} range={range}>
      {word}
    </Word>
  ))
}

/** En pantallas táctiles: al llegar a la frase, las palabras se encienden solas una tras otra (una vez). */
const STAGGER = { visible: { transition: { staggerChildren: 0.06 } } }
const WORD = { hidden: { opacity: 0.14 }, visible: { opacity: 1, transition: { duration: 0.35, ease: "easeOut" as const } } }
function TimedWords() {
  return (
    <motion.span initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.6 }} variants={STAGGER}>
      {WORDS.map(({ id, word }) => (
        <motion.span key={id} variants={WORD} className="inline-block">
          {word}&nbsp;
        </motion.span>
      ))}
    </motion.span>
  )
}

/** Frase de Angela que se enciende palabra a palabra. */
export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const scrollLinked = useScrollEffects()
  return (
    <section className="py-[14vh]">
      <p ref={ref} className="max-w-[22ch] text-[clamp(30px,4.6vw,68px)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
        {reduce ? TEXT : scrollLinked ? <ScrollWords target={ref} /> : <TimedWords />}
      </p>
    </section>
  )
}
