import { PageHeader } from "@/components/common/page-header"

type ComingSoonProps = { title: string; text: string }

/** Página de aviso sencilla (título, texto y enlace de vuelta); la usa la página de «no encontrado». */
export function ComingSoon({ title, text }: ComingSoonProps) {
  return (
    <section className="max-w-[60ch]">
      <PageHeader title={title} intro={text} />
    </section>
  )
}
