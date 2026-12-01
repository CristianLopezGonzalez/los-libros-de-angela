import { Field } from "@/components/common/form-field"
import { Segmented } from "@/components/common/segmented"
import type { EntryValues } from "@/features/shelf/entry"
import { type ReadingStatus } from "@/lib/data"
import { READING_STATUS } from "@/lib/reading"

/** Estados que se pueden elegir al meter un libro (Abandonado se pone después, desde su ficha). */
const ENTRY_STATUS: { value: ReadingStatus; label: string }[] = (["pendiente", "leyendo", "leido"] as const).map((value) => ({
  value,
  label: READING_STATUS[value],
}))

type Props = { id: string; values: EntryValues; errors: { pages?: string; currentPage?: string }; onChange: (v: EntryValues) => void }

/** Páginas (obligatorio), estado inicial y, si lo está leyendo, por qué página va. */
export function ShelfEntryFields({ id, values, errors, onChange }: Props) {
  return (
    <div className="grid gap-4">
      <Field
        id={`${id}-pages`}
        label="Páginas"
        type="number"
        inputMode="numeric"
        min={1}
        value={values.pages}
        onChange={(e) => onChange({ ...values, pages: e.target.value })}
        error={errors.pages}
        hint={errors.pages ? undefined : "Las que pone en la ficha del libro. Sirven para calcular tu progreso."}
        className="max-w-[180px]"
      />
      <div className="grid gap-1.5">
        <span className="text-[14px] font-medium">Estado</span>
        <div>
          <Segmented name={`${id}-status`} label="Estado de lectura" value={values.status} options={ENTRY_STATUS} onChange={(status) => onChange({ ...values, status })} />
        </div>
      </div>
      {/* Siempre visible (el formulario no cambia de tamaño); solo se puede escribir si lo está leyendo. */}
      <Field
        id={`${id}-currentPage`}
        label="Voy por la página"
        type="number"
        inputMode="numeric"
        min={0}
        disabled={values.status !== "leyendo"}
        value={values.status === "leyendo" ? values.currentPage : ""}
        placeholder={values.status === "leido" && values.pages ? values.pages : values.status === "leyendo" ? "0" : "—"}
        onChange={(e) => onChange({ ...values, currentPage: e.target.value })}
        error={errors.currentPage}
        hint={
          values.status === "leyendo"
            ? "Si acabas de empezarlo, déjalo vacío."
            : values.status === "leido"
              ? "Ya lo has terminado: cuenta como leído entero."
              : "Solo hace falta si lo estás leyendo."
        }
        className="max-w-[180px]"
      />
    </div>
  )
}
