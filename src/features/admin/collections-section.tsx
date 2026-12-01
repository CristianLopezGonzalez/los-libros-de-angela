import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Field } from "@/components/common/form-field"
import { PillButton } from "@/components/common/pill-button"
import { Group } from "@/components/common/settings-group"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { COLLECTION_ICONS } from "@/lib/categories"
import { slugify, useCollections } from "@/lib/data"
import { newId } from "@/lib/local-store"
import { selectClass, iconButton } from "@/features/admin/styles"

/** Colecciones: renombrar, cambiar icono, reordenar, borrar y añadir. */
export function CollectionsSection() {
  const [collections, setCollections] = useCollections()
  const [label, setLabel] = useState("")
  const [icon, setIcon] = useState("book")
  const [error, setError] = useState<string>()

  function move(i: number, dir: -1 | 1) {
    setCollections((prev) => {
      const next = [...prev]
      ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
      return next
    })
  }

  function rename(id: string, value: string) {
    const clean = value.trim()
    const current = collections.find((c) => c.id === id)
    if (!current || clean === current.label) return
    if (!clean) return toast.error("El nombre no puede quedar vacío.")
    setCollections((prev) => prev.map((c) => (c.id === id ? { ...c, label: clean } : c)))
    toast.success("Colección renombrada")
  }

  function add(e: FormEvent) {
    e.preventDefault()
    const clean = label.trim()
    if (!clean) return setError("Escribe el nombre de la colección.")
    if (collections.some((c) => c.label.toLowerCase() === clean.toLowerCase())) return setError("Ya hay una colección con ese nombre.")
    let slug = slugify(clean) || "coleccion"
    while (collections.some((c) => c.slug === slug)) slug += "-2"
    setCollections((prev) => [...prev, { id: newId(), slug, label: clean, icon }])
    toast.success("Colección añadida", { description: "Ya aparece en el menú y en la portada." })
    setLabel("")
    setIcon("book")
    setError(undefined)
  }

  return (
    <Group title="Colecciones" id="admin-colecciones">
      <ul aria-label="Colecciones del menú">
        {collections.map((c, i) => {
          const Icon = COLLECTION_ICONS[c.icon]?.icon
          return (
            <li key={c.id} className="flex items-center gap-2 border-b border-border px-4 py-3 sm:gap-3 sm:px-5">
              <label className="relative shrink-0">
                <span className="sr-only">Icono de {c.label}</span>
                <span className="pointer-events-none absolute inset-0 grid place-items-center text-foreground">{Icon && <Icon className="size-[18px]" />}</span>
                <select
                  value={c.icon}
                  onChange={(e) => setCollections((prev) => prev.map((x) => (x.id === c.id ? { ...x, icon: e.target.value } : x)))}
                  className="size-10 cursor-pointer appearance-none rounded-[12px] bg-foreground/[0.05] text-transparent outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
                >
                  {Object.entries(COLLECTION_ICONS).map(([k, v]) => (
                    <option key={k} value={k} className="text-foreground">
                      {v.label}
                    </option>
                  ))}
                </select>
              </label>
              <input
                aria-label={`Nombre de la colección ${i + 1}`}
                defaultValue={c.label}
                key={c.label}
                onBlur={(e) => rename(c.id, e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                className="h-10 min-w-0 flex-1 rounded-[10px] border border-transparent bg-transparent px-2.5 text-[15px] font-medium outline-none transition-[border-color,background-color] duration-150 ease-out hover:bg-foreground/[0.04] focus-visible:border-ring focus-visible:bg-background"
              />
              <button type="button" className={iconButton} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Subir ${c.label}`}>
                <ArrowUp />
              </button>
              <button type="button" className={iconButton} onClick={() => move(i, 1)} disabled={i === collections.length - 1} aria-label={`Bajar ${c.label}`}>
                <ArrowDown />
              </button>
              <ConfirmDialog
                destructive
                trigger={
                  <button type="button" className={iconButton} disabled={collections.length === 1} aria-label={`Borrar ${c.label}`}>
                    <Trash2 />
                  </button>
                }
                title={`¿Borrar «${c.label}»?`}
                description="Desaparecerá del menú y de la portada. Los libros de esta colección tendrán que moverse a otra."
                confirmLabel="Borrar colección"
                onConfirm={() => setCollections((prev) => prev.filter((x) => x.id !== c.id))}
              />
            </li>
          )
        })}
      </ul>
      <form onSubmit={add} noValidate className="px-5 py-5 sm:px-6">
        <h3 className="text-[16px] font-semibold tracking-[-0.01em]">Añadir una colección</h3>
        <p className="mt-1 text-[14px] text-muted-foreground">Para renombrar una, pulsa sobre su nombre y escribe.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1.6fr_1fr] sm:items-start">
          <Field id="col-nombre" label="Nombre" value={label} onChange={(e) => setLabel(e.target.value)} error={error} autoComplete="off" />
          <div className="grid content-start gap-1.5">
            <label htmlFor="col-icono" className="text-[14px] font-medium">
              Icono
            </label>
            <select id="col-icono" value={icon} onChange={(e) => setIcon(e.target.value)} className={selectClass}>
              {Object.entries(COLLECTION_ICONS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <PillButton type="submit">
            <Plus /> Añadir colección
          </PillButton>
        </div>
      </form>
    </Group>
  )
}
