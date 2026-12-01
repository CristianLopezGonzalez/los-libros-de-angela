import { motion, useReducedMotion } from "motion/react"

import { HeroCovers } from "@/features/home/hero-covers"

const EASE_OUT = [0.23, 1, 0.32, 1] as const

/**
 * Letras del titular precalculadas fuera del render: cada una con su clave estable y su
 * orden global (para escalonar la entrada en ola sin contar dentro del render).
 */
const HERO_LINES = (() => {
  let order = 0
  return [
    { id: "linea-1", words: ["Los", "libros"], accent: false },
    { id: "linea-2", words: ["de", "Angela"], accent: true },
  ].map((line) => ({
    ...line,
    words: line.words.map((word) => ({
      id: `${line.id}-${word}`,
      letters: [...word].map((char, ci) => ({ id: `${word}-${ci}`, char, order: order++ })),
    })),
  }))
})()

/** Titular gigante «Los libros de Angela» con las letras subiendo en ola, y el abanico de portadas. */
export function Hero() {
  const reduce = useReducedMotion()
  return (
    <section className="grid min-h-[calc(100svh-7rem)] content-center items-center gap-10 pb-10 min-[1600px]:grid-cols-[auto_minmax(0,1fr)] min-[1600px]:gap-10">
      <HeroCovers />
      <div className="min-w-0 min-[1600px]:order-first">
        <h1
          aria-label="Los libros de Angela"
          className="font-heading text-[clamp(56px,11.5vw,184px)] leading-[0.92] font-extrabold tracking-[-0.045em]"
        >
          {HERO_LINES.map((line) => (
            <span key={line.id} aria-hidden="true" className={`block ${line.accent ? "text-primary" : ""}`}>
              {line.words.map((word) => (
                // el recorte permite que las letras suban desde abajo; el relleno deja sitio a los rabillos
                // (g) y a los bordes de cada letra, y los márgenes negativos lo compensan
                <span key={word.id} className="mr-[0.22em] inline-block align-top last:mr-0">
                  <span className="-mx-[0.1em] -mb-[0.22em] inline-block overflow-clip px-[0.1em] pb-[0.22em] align-top">
                    {word.letters.map((letter) => (
                      <motion.span
                        key={letter.id}
                        className="inline-block origin-bottom-left"
                        initial={reduce ? false : { y: "110%", rotate: 8 }}
                        animate={{ y: "0%", rotate: 0 }}
                        transition={{ type: "spring", visualDuration: 0.7, bounce: 0.18, delay: 0.1 + letter.order * 0.035 }}
                      >
                        {letter.char}
                      </motion.span>
                    ))}
                  </span>
                </span>
              ))}
            </span>
          ))}
        </h1>
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9, ease: EASE_OUT }}
          className="mt-8 max-w-[38ch] text-[17px] text-muted-foreground text-pretty"
        >
          Una lista de libros y ediciones que le haría ilusión recibir.
        </motion.p>
      </div>
    </section>
  )
}
