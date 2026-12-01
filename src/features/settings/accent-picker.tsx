import { Check, Equal } from "lucide-react"

import { ACCENTS, useAppearance, type Accent, type ShelfAccent } from "@/lib/appearance"

type Option<T extends string> = { id: T; label: string; swatch: string | null }

/** Fila de muestras de color (radios nativos: se maneja con flechas del teclado). */
function Swatches<T extends string>({ name, legend, options, value, onChange }: { name: string; legend: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-3 sm:gap-x-6">
        {options.map((o) => (
          <label key={o.id} className="group flex w-14 cursor-pointer flex-col items-center gap-2">
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="peer sr-only" />
            <span
              className="grid size-11 place-items-center rounded-full ring-offset-2 ring-offset-card transition-[transform,box-shadow] duration-200 ease-(--ease-out) group-active:scale-95 peer-checked:ring-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring motion-reduce:transition-none"
              style={o.swatch ? { backgroundColor: o.swatch, ["--tw-ring-color" as string]: o.swatch } : { backgroundColor: "var(--brand)", ["--tw-ring-color" as string]: "var(--brand)" }}
            >
              {o.swatch === null && <Equal className="size-5 text-white group-has-checked:hidden" strokeWidth={2.5} />}
              <Check className="size-5 scale-50 text-white opacity-0 transition-[opacity,transform] duration-200 ease-(--ease-out) group-has-checked:scale-100 group-has-checked:opacity-100 motion-reduce:transition-none" strokeWidth={2.5} />
            </span>
            <span className="text-center text-[12px] leading-tight text-muted-foreground group-has-checked:font-medium group-has-checked:text-foreground">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const ACCENT_OPTIONS: Option<Accent>[] = ACCENTS.map((a) => ({ id: a.id, label: a.label, swatch: a.swatch }))

/** Color principal de la app. */
export function AccentPicker() {
  const { accent, setAccent } = useAppearance()
  return <Swatches name="accent" legend="Color principal" options={ACCENT_OPTIONS} value={accent} onChange={setAccent} />
}

const SHELF_OPTIONS: Option<ShelfAccent>[] = [{ id: "igual", label: "Igual que la app", swatch: null }, ...ACCENT_OPTIONS]

/** Color principal de la Estantería (puede ser el mismo que el de la app). */
export function ShelfAccentPicker() {
  const { shelfAccent, setShelfAccent } = useAppearance()
  return <Swatches name="shelf-accent" legend="Color de la Estantería" options={SHELF_OPTIONS} value={shelfAccent} onChange={setShelfAccent} />
}
