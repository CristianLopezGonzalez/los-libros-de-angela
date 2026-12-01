type SegmentedProps<T extends string> = {
  name: string
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

/**
 * Control segmentado (estilo iOS) hecho con radios nativos:
 * se recorre con las flechas del teclado y los lectores de pantalla lo anuncian como grupo.
 */
export function Segmented<T extends string>({ name, label, value, options, onChange }: SegmentedProps<T>) {
  return (
    <fieldset className="inline-flex rounded-full bg-foreground/[0.06] p-1">
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <label key={o.value} className="cursor-pointer">
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only" />
          <span className="block rounded-full px-3.5 py-1.5 text-[13px] font-medium text-foreground/70 transition-[background-color,color,box-shadow] duration-150 ease-out peer-checked:bg-card peer-checked:text-foreground peer-checked:shadow-[0_1px_3px_rgb(0_0_0/0.12)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
            {o.label}
          </span>
        </label>
      ))}
    </fieldset>
  )
}
