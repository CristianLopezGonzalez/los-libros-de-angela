import { CalendarHeart, Plus, Trash2 } from "lucide-react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Field } from "@/components/common/form-field"
import { PillButton } from "@/components/common/pill-button"
import { Group } from "@/components/common/settings-group"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { useSpecialDates } from "@/lib/data"
import { newId } from "@/lib/local-store"
import { iconButton } from "@/features/admin/styles"
import { MONTHS, startOfToday, daysUntil } from "@/lib/dates"

/** Fechas especiales que se repiten cada año, con cuenta atrás. */
export function SpecialDatesSection() {
  const [dates, setDates] = useSpecialDates()
  const [label, setLabel] = useState("")
  const [date, setDate] = useState("")
  const [errors, setErrors] = useState<{ label?: string; date?: string }>({})
  const [today] = useState(startOfToday)
  const hasBirthday = dates.some((d) => /cumplea/i.test(d.label))
  const sorted = [...dates].sort((a, b) => daysUntil(a.date, today) - daysUntil(b.date, today))

  function add(e: FormEvent) {
    e.preventDefault()
    const err: typeof errors = {}
    if (!label.trim()) err.label = "Ponle un nombre, por ejemplo «Cumpleaños de Angela»."
    if (!date) err.date = "Elige el día."
    setErrors(err)
    if (Object.keys(err).length) return
    setDates((prev) => [...prev, { id: newId(), label: label.trim(), date: date.slice(5) }])
    toast.success("Fecha guardada")
    setLabel("")
    setDate("")
  }

  return (
    <Group title="Fechas especiales" id="admin-fechas">
      <form onSubmit={add} noValidate className="px-5 py-5 sm:px-6">
        <h3 className="text-[16px] font-semibold tracking-[-0.01em]">Añadir una fecha</h3>
        <p className="mt-1 text-[14px] text-muted-foreground">Se repiten cada año. Sirven para los recordatorios y para una cuenta atrás.</p>
        {!hasBirthday && (
          <button
            type="button"
            onClick={() => setLabel("Cumpleaños de Angela")}
            className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full bg-primary/10 px-3 text-[13px] font-medium text-primary transition-colors duration-150 ease-out hover:bg-primary/15"
          >
            <CalendarHeart className="size-4" /> Cumpleaños de Angela
          </button>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-[1.4fr_1fr] sm:items-start">
          <Field id="fecha-nombre" label="Nombre" value={label} onChange={(e) => setLabel(e.target.value)} error={errors.label} autoComplete="off" />
          <Field id="fecha-dia" label="Día" type="date" value={date} onChange={(e) => setDate(e.target.value)} error={errors.date} />
        </div>
        <div className="mt-4 flex justify-end">
          <PillButton type="submit">
            <Plus /> Añadir fecha
          </PillButton>
        </div>
      </form>
      {sorted.length > 0 && (
        <ul aria-label="Fechas guardadas">
          {sorted.map((d) => {
            const [m, day] = d.date.split("-").map(Number)
            const left = daysUntil(d.date, today)
            return (
              <li key={d.id} className="flex items-center gap-3 border-t border-border px-5 py-3.5 sm:px-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-primary/10 text-[15px] font-semibold text-primary tabular-nums">{day}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium">{d.label}</p>
                  <p className="text-[13px] text-muted-foreground">
                    {day} de {MONTHS[m - 1]} · {left === 0 ? "¡Es hoy!" : left === 1 ? "Mañana" : `Faltan ${left} días`}
                  </p>
                </div>
                <ConfirmDialog
                  destructive
                  trigger={
                    <button type="button" className={iconButton} aria-label={`Borrar ${d.label}`}>
                      <Trash2 />
                    </button>
                  }
                  title={`¿Borrar «${d.label}»?`}
                  description="Dejará de usarse para recordatorios y para la cuenta atrás."
                  confirmLabel="Borrar fecha"
                  onConfirm={() => setDates((prev) => prev.filter((x) => x.id !== d.id))}
                />
              </li>
            )
          })}
        </ul>
      )}
    </Group>
  )
}
