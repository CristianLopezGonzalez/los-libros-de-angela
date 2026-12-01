import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/react/daygrid"
import interactionPlugin from "@fullcalendar/react/interaction"
import esLocale from "@fullcalendar/react/locales/es"
import formaTheme from "@fullcalendar/react/themes/forma"

import "@fullcalendar/react/skeleton.css"
import "@fullcalendar/react/themes/forma/theme.css"
import "./releases-calendar.css"

import { useIsMobile } from "@/hooks/use-mobile"
import { coverSrc } from "@/lib/covers"
import type { Release } from "@/lib/data"

type ReleasesCalendarProps = {
  releases: Release[]
  /** Pulsar una salida. */
  onOpen: (r: Release) => void
  /** Pulsar un día vacío (solo Angela): añadir una salida ese día. */
  onAddOnDay?: (iso: string) => void
}

/** Vista de mes del calendario de salidas: cada libro en su día, con su portada. */
export function ReleasesCalendar({ releases, onOpen, onAddOnDay }: ReleasesCalendarProps) {
  // En el móvil no caben nombres de día ni títulos: una letra por día y solo la portada.
  const narrow = useIsMobile()
  return (
    <div className="calendario-salidas mt-8 overflow-hidden rounded-[20px] bg-card ring-1 ring-foreground/[0.07]">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin, formaTheme]}
        locale={esLocale}
        initialView="dayGridMonth"
        firstDay={1}
        height="auto"
        borderless
        fixedWeekCount={false}
        dayMaxEvents={narrow ? 2 : 3}
        dayHeaderFormat={narrow ? { weekday: "narrow" } : { weekday: "long" }}
        headerToolbar={{ start: "title", end: "today prev,next" }}
        events={releases.map((r) => ({ id: r.id, title: r.title, start: r.date, allDay: true, extendedProps: { release: r } }))}
        eventContent={({ event }) => {
          const r = event.extendedProps.release as Release
          if (narrow)
            return r.photo ? (
              <img src={coverSrc(r.photo)} alt={r.title} className="mx-auto my-0.5 aspect-[2/3] w-full max-w-7 rounded-[2px] object-cover" />
            ) : (
              <span className="block truncate py-0.5 text-[10px]" title={r.title}>{r.title}</span>
            )
          return (
            <span className="flex min-w-0 items-center gap-1.5 py-0.5" title={`${r.title} · ${r.author}`}>
              {r.photo ? <img src={coverSrc(r.photo)} alt="" className="aspect-[2/3] w-5 shrink-0 rounded-[2px] object-cover" /> : null}
              <span className="truncate">{r.title}</span>
            </span>
          )
        }}
        eventClick={({ event, jsEvent }) => {
          jsEvent.preventDefault()
          onOpen(event.extendedProps.release as Release)
        }}
        dateClick={onAddOnDay ? ({ dateStr }) => onAddOnDay(dateStr.slice(0, 10)) : undefined}
      />
    </div>
  )
}
