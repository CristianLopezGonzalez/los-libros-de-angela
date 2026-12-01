import { ChevronDown } from "lucide-react"
import type { ReactNode } from "react"

import { Switch } from "@/components/ui/switch"

type GroupProps = { title: string; id: string; children: ReactNode }

/** Grupo de ajustes al estilo de Ajustes de Apple: título pequeño y tarjeta con filas. */
export function Group({ title, id, children }: GroupProps) {
  return (
    <section aria-labelledby={id} className="mt-10 first-of-type:mt-8">
      <h2 id={id} className="mb-2.5 px-1 text-[13px] font-semibold text-muted-foreground">
        {title}
      </h2>
      <div className="divide-y divide-border rounded-[20px] border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
        {children}
      </div>
    </section>
  )
}

type CollapsibleGroupProps = GroupProps & { hint: string }

/**
 * Grupo de ajustes desplegable: una fila con el título, un resumen de lo que hay dentro y una flecha.
 * Es un <details> nativo: se abre con clic, Intro o Espacio y los lectores de pantalla lo anuncian como desplegable.
 */
export function CollapsibleGroup({ title, hint, id, children }: CollapsibleGroupProps) {
  return (
    <details id={id} className="group/ajuste rounded-[20px] border border-border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-[20px] px-5 py-4 transition-colors duration-150 ease-out hover:bg-foreground/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-6 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-[17px] font-semibold tracking-[-0.01em]">{title}</span>
          <span className="mt-0.5 block text-[14px] text-muted-foreground">{hint}</span>
        </span>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-open/ajuste:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="divide-y divide-border border-t border-border">{children}</div>
    </details>
  )
}

type RowProps = { title: string; description?: ReactNode; children?: ReactNode; aside?: ReactNode }

/** Fila de un grupo: título, descripción, una acción al lado (aside) y contenido debajo (children). */
export function Row({ title, description, children, aside }: RowProps) {
  return (
    <div className="px-5 py-5 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-[16px] font-semibold tracking-[-0.01em]">{title}</h3>
          {description && <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground text-pretty">{description}</p>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}

type SwitchRowProps = { id: string; title: string; description: string; checked: boolean; onChange: (checked: boolean) => void }

/** Fila con interruptor: toda la fila es la etiqueta, así se puede pulsar en cualquier sitio. */
export function SwitchRow({ id, title, description, checked, onChange }: SwitchRowProps) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-6 px-5 py-4 sm:px-6">
      <span className="min-w-0">
        <span className="block text-[16px] font-semibold tracking-[-0.01em]">{title}</span>
        <span className="mt-1 block text-[14px] leading-relaxed text-muted-foreground text-pretty">{description}</span>
      </span>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </label>
  )
}
