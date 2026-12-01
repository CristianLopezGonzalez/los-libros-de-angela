import { CalendarPlus, ChevronDown, Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
import { useLocation } from "react-router-dom"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { PageHeader } from "@/components/common/page-header"
import { PillButton } from "@/components/common/pill-button"
import { StoreLink } from "@/components/common/store-link"
import { iconButton } from "@/features/admin/styles"
import { ReleaseDialog, type ReleaseInput } from "@/features/releases/release-dialog"
import { MoveToWishesButton } from "@/features/releases/move-to-wishes"
import { OwnedButton } from "@/features/shelf/owned-button"
import type { ShelfEntry } from "@/features/shelf/use-shelf"
import { useShelf } from "@/features/shelf/use-shelf"
import { coverSrc } from "@/lib/covers"
import { useReleases, type Release } from "@/lib/data"
import { daysFrom, MONTHS, parseDay, startOfToday } from "@/lib/dates"
import { newId } from "@/lib/local-store"
import { useReservationRules } from "@/lib/reservations"
import { cn } from "@/lib/utils"

const NO_SPACE = "No queda espacio para guardar más portadas. Quita alguna salida con foto y vuelve a probar."
const weekday = new Intl.DateTimeFormat("es-ES", { weekday: "short" })
const longDate = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" })

/** Cuánto falta, en palabras. */
function countdown(days: number) {
  if (days === 0) return "Sale hoy"
  if (days === 1) return "Sale mañana"
  if (days < 7) return `En ${days} días`
  if (days < 60) return `En ${Math.round(days / 7)} ${Math.round(days / 7) === 1 ? "semana" : "semanas"}`
  return `En ${Math.round(days / 30)} meses`
}

/** Agrupa salidas por mes ("2026-12") conservando el orden. */
function byMonth(list: Release[]) {
  const groups: { key: string; label: string; items: Release[] }[] = []
  for (const r of list) {
    const key = r.date.slice(0, 7)
    const d = parseDay(r.date)
    let g = groups.find((x) => x.key === key)
    if (!g) groups.push((g = { key, label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`, items: [] }))
    g.items.push(r)
  }
  return groups
}

/** Calendario de salidas: libros que están por salir, por meses y con cuánto falta. Angela los gestiona. */
export function ReleasesPage() {
  const [releases, setReleases] = useReleases()
  const { isAngela } = useReservationRules()
  const { markRelease } = useShelf()
  const [today] = useState(startOfToday)
  const [editing, setEditing] = useState<Release | "new" | null>(null)
  const [session, setSession] = useState(0)
  const location = useLocation()

  const sorted = [...releases].sort((a, b) => a.date.localeCompare(b.date))
  const upcoming = sorted.filter((r) => daysFrom(today, r.date) >= 0)
  const past = sorted.filter((r) => daysFrom(today, r.date) < 0).reverse()

  const open = (what: Release | "new") => {
    setSession((s) => s + 1)
    setEditing(what)
  }

  function save(input: ReleaseInput) {
    const current = editing
    const ok =
      current === "new"
        ? setReleases((prev) => [...prev, { id: newId(), ...input }])
        : setReleases((prev) => prev.map((r) => (current && r.id === current.id ? { ...r, ...input } : r)))
    if (!ok) {
      toast.error(NO_SPACE)
      return false
    }
    toast.success(current === "new" ? "Añadido al calendario" : "Cambios guardados", {
      description: `«${input.title}» · ${longDate.format(parseDay(input.date))}`,
    })
    return true
  }

  function remove(r: Release) {
    setReleases((prev) => prev.filter((x) => x.id !== r.id))
    toast.success("Quitado del calendario")
  }

  const itemProps = { today, isAngela, onEdit: open, onRemove: remove, onOwned: markRelease }

  return (
    <article className="max-w-[860px] pb-10">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <PageHeader title="Calendario de salidas" intro="Libros que están por salir y que Angela no quiere perderse." />
        {isAngela && (
          <PillButton className="h-11 px-5 text-[15px]" onClick={() => open("new")}>
            <CalendarPlus /> Añadir salida
          </PillButton>
        )}
      </div>

      {upcoming.length === 0 ? (
        <div className="mt-10 rounded-[20px] border border-dashed border-border px-6 py-12 text-center">
          <h2 className="text-[18px] font-semibold tracking-[-0.01em]">No hay salidas a la vista</h2>
          <p className="mx-auto mt-2 max-w-[46ch] text-[15px] leading-relaxed text-muted-foreground text-pretty">
            {isAngela
              ? "Añade los libros que van a salir con su fecha y aquí verás cuánto falta para cada uno."
              : "Cuando Angela apunte libros que están por salir, aparecerán aquí con su fecha."}
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-10">
          {byMonth(upcoming).map((g) => (
            <section key={g.key} aria-labelledby={`mes-${g.key}`}>
              <h2 id={`mes-${g.key}`} className="text-[15px] font-semibold tracking-[-0.01em] first-letter:uppercase">
                {g.label}
              </h2>
              <ul className="mt-3 grid gap-3">
                {g.items.map((r) => (
                  <ReleaseItem key={r.id} release={r} {...itemProps} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {past.length > 0 && (
        <details className="group mt-12 border-t border-border pt-6">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] [&::-webkit-details-marker]:hidden">
            Ya han salido <span className="font-normal text-muted-foreground">({past.length})</span>
            <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <ul className="mt-4 grid gap-3">
            {past.map((r) => (
              <ReleaseItem key={r.id} release={r} {...itemProps} />
            ))}
          </ul>
        </details>
      )}

      <ReleaseDialog
        open={editing !== null}
        release={editing === "new" ? null : editing}
        session={`${location.key}-${session}`}
        onClose={() => setEditing(null)}
        onSave={save}
      />
    </article>
  )
}

type ReleaseItemProps = {
  release: Release
  today: Date
  isAngela: boolean
  onEdit: (r: Release) => void
  onRemove: (r: Release) => void
  onOwned: (r: Release, entry: ShelfEntry) => void
}

/** Una salida: el día destacado, la portada, los datos, cuánto falta y la tienda. */
function ReleaseItem({ release: r, today, isAngela, onEdit, onRemove, onOwned }: ReleaseItemProps) {
  const day = parseDay(r.date)
  const days = daysFrom(today, r.date)
  const soon = days >= 0 && days <= 7
  return (
    <li className="flex gap-3 rounded-[20px] bg-card p-3.5 ring-1 ring-foreground/[0.07] sm:gap-5 sm:p-5">
      {/* Día */}
      <div className={cn("grid w-12 shrink-0 content-center justify-items-center self-start rounded-[14px] py-2.5 text-center sm:w-14", soon ? "bg-primary text-primary-foreground" : "bg-foreground/[0.05]")}>
        <span className="text-[11px] font-semibold tracking-[0.04em] uppercase opacity-75">{weekday.format(day).replace(".", "")}</span>
        <span className="text-[22px] leading-none font-extrabold tracking-[-0.03em] sm:text-[24px]">{day.getDate()}</span>
        <span className="mt-0.5 text-[11px] font-medium opacity-75">{MONTHS[day.getMonth()].slice(0, 3)}</span>
      </div>

      {r.photo ? (
        <img src={coverSrc(r.photo)} alt="" loading="lazy" decoding="async" className="aspect-[2/3] w-11 shrink-0 self-start rounded-[3px_6px_6px_3px] object-cover shadow-[0_6px_14px_rgb(0_0_0/0.14)] sm:w-16" />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[15px] leading-snug font-semibold tracking-[-0.01em] text-pretty sm:text-[16px]">{r.title}</h3>
            <p className="mt-0.5 text-[14px] text-muted-foreground">{r.author}</p>
          </div>
          {isAngela && (
            <div className="-mt-1.5 -mr-1.5 flex shrink-0 max-sm:flex-col sm:-mr-2">
              <button type="button" className={iconButton} onClick={() => onEdit(r)} aria-label={`Editar ${r.title}`}>
                <Pencil />
              </button>
              <ConfirmDialog
                destructive
                trigger={
                  <button type="button" className={iconButton} aria-label={`Quitar ${r.title} del calendario`}>
                    <Trash2 />
                  </button>
                }
                title={`¿Quitar «${r.title}» del calendario?`}
                description="Dejará de aparecer en el calendario de salidas."
                confirmLabel="Quitar"
                onConfirm={() => onRemove(r)}
              />
            </div>
          )}
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-3">
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[12px] font-medium",
              days < 0 ? "bg-foreground/[0.06] text-muted-foreground" : soon ? "bg-primary/10 text-primary" : "bg-foreground/[0.06] text-foreground/80",
            )}
          >
            {days < 0 ? `Salió el ${longDate.format(day)}` : countdown(days)}
          </span>
          {r.link && <StoreLink url={r.link} compact />}
          {isAngela && days <= 0 && <MoveToWishesButton release={r} />}
          {isAngela && <OwnedButton title={r.title} from="calendario" compact onConfirm={(entry) => onOwned(r, entry)} />}
        </div>
      </div>
    </li>
  )
}
