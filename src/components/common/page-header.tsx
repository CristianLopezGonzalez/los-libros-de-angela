type PageHeaderProps = { title: string; intro?: string }

/** Título de página y entradilla. Todas las páginas lo usan para que la jerarquía sea la misma. */
export function PageHeader({ title, intro }: PageHeaderProps) {
  return (
    <header>
      <h1 className="font-heading text-[clamp(32px,4.2vw,52px)] leading-[1.04] font-extrabold tracking-[-0.035em] text-balance">{title}</h1>
      {intro && <p className="mt-3 text-[17px] leading-relaxed text-muted-foreground text-pretty">{intro}</p>}
    </header>
  )
}
