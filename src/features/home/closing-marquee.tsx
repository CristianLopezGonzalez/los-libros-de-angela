
/** Cierre de la home: cinta en bucle «¿Le regalas un libro?». */
export function Closing() {
  const phrase = "¿Le regalas un libro?"
  const item = (outline: boolean, key: string) => (
    <span key={key} className="flex items-center gap-[0.35em]">
      <span className={outline ? "text-transparent [-webkit-text-stroke:1.5px_var(--foreground)]" : ""}>{phrase}</span>
      <span aria-hidden="true" className="size-[0.16em] shrink-0 translate-y-[0.12em] rounded-full bg-primary" />
    </span>
  )
  const track = [0, 1, 2, 3].map((i) => item(i % 2 === 1, String(i)))
  return (
    <section className="-mx-5 overflow-clip pt-[6vh] pb-[10vh] md:-mx-10 lg:-mx-14">
      <div className="marquee flex w-max gap-[0.35em] text-[clamp(48px,8vw,128px)] leading-[1.05] font-extrabold tracking-[-0.045em] whitespace-nowrap" aria-hidden="true">
        <div className="flex gap-[0.35em]">{track}</div>
        <div className="flex gap-[0.35em]">{track}</div>
      </div>
    </section>
  )
}
