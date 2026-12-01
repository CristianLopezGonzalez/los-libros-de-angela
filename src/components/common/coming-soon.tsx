import { PageHeader } from "@/components/common/page-header"

type ComingSoonProps = { title: string; text: string }

/** Página provisional para secciones que aún no están construidas. */
export function ComingSoon({ title, text }: ComingSoonProps) {
  return (
    <section className="max-w-[60ch]">
      <PageHeader title={title} intro={text} />
    </section>
  )
}
