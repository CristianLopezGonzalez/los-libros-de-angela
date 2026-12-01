import type { ReactNode } from "react"

import { PageHeader } from "@/components/common/page-header"

type InfoPageProps = { title: string; intro?: string; draft?: boolean; children: ReactNode }

/** Plantilla de lectura para las páginas informativas del footer (FAQ, legales). */
export function InfoPage({ title, intro, draft, children }: InfoPageProps) {
  return (
    <article className="max-w-[68ch] pb-10">
      <PageHeader title={title} intro={intro} />
      {draft && (
        <p className="mt-6 rounded-[14px] bg-primary/8 px-4 py-3 text-[14px] leading-relaxed text-foreground/80">
          Borrador: este texto hay que completarlo y revisarlo antes de publicar la app.
        </p>
      )}
      <div className="mt-10 space-y-8 text-[16px] leading-[1.65] text-foreground/85 [&_h2]:mb-2 [&_h2]:text-[20px] [&_h2]:font-semibold [&_h2]:tracking-[-0.015em] [&_h2]:text-foreground [&_p+p]:mt-3 [&_p+ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_li]:marker:text-muted-foreground">
        {children}
      </div>
    </article>
  )
}
