import { BellOff, BellRing, Send } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { PillButton } from "@/components/common/pill-button"
import { CollapsibleGroup, Row, SwitchRow } from "@/components/common/settings-group"
import { useNotificationPrefs } from "@/lib/data"
import { sendTestPush, usePush, type PushStatus } from "@/lib/push"
import { useReservationRules } from "@/lib/reservations"

const STATUS_TEXT: Record<PushStatus, string> = {
  cargando: "Comprobando…",
  "no-disponible": "Este navegador no admite avisos. Prueba desde la app instalada o con Chrome, Edge o Safari.",
  "instalar-ios": "En iPhone y iPad los avisos solo llegan con la app instalada: menú › Instalar app.",
  bloqueados: "Has bloqueado los avisos para esta web. Vuelve a permitirlos en los ajustes del navegador.",
  activos: "Activados en este dispositivo.",
  inactivos: "Desactivados en este dispositivo.",
}

/**
 * Avisos: un resumen por notificación el día 1 de cada mes, solo si hay novedades.
 * Cada uno elige qué entra: la familia, libros nuevos y recordatorios de lo reservado;
 * Angela, las salidas de su calendario y su reto (nunca nada sobre reservas).
 */
export function NotificationsSection() {
  const [prefs, setPrefs] = useNotificationPrefs()
  const { isAngela } = useReservationRules()
  const { status, enable, disable } = usePush()
  const [busy, setBusy] = useState(false)

  async function run(action: () => Promise<unknown>, ok?: string) {
    setBusy(true)
    try {
      await action()
      if (ok) toast.success(ok)
    } catch {
      toast.error("No se ha podido completar. Revisa la conexión y vuelve a probar.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <CollapsibleGroup title="Notificaciones" hint="Un resumen al mes en este dispositivo" id="ajustes-notificaciones">
      <Row
        title="Resumen mensual"
        description={
          <>
            El día 1 de cada mes, una notificación con lo que haya de nuevo (si no hay nada, no llega).
            <span className="mt-1 block font-medium text-foreground/80">{STATUS_TEXT[status]}</span>
          </>
        }
        aside={
          status === "activos" ? (
            <PillButton variant="secondary" disabled={busy} onClick={() => run(disable, "Avisos desactivados en este dispositivo")}>
              <BellOff /> Desactivar
            </PillButton>
          ) : status === "inactivos" ? (
            <PillButton disabled={busy} onClick={() => run(enable)}>
              <BellRing /> Activar
            </PillButton>
          ) : null
        }
      />
      {isAngela ? (
        <>
          <SwitchRow
            id="notif-salidas"
            title="Salidas del calendario"
            description="Los libros de tu calendario que salen ese mes."
            checked={prefs.releases ?? true}
            onChange={(v) => setPrefs({ ...prefs, releases: v })}
          />
          <SwitchRow
            id="notif-reto"
            title="Reto de lectura"
            description="Cómo vas con el reto del año."
            checked={prefs.readingGoal ?? true}
            onChange={(v) => setPrefs({ ...prefs, readingGoal: v })}
          />
        </>
      ) : (
        <>
          <SwitchRow id="notif-nuevos" title="Libros nuevos" description="Cuántos libros ha añadido Angela a su lista." checked={prefs.newBooks} onChange={(v) => setPrefs({ ...prefs, newBooks: v })} />
          <SwitchRow
            id="notif-recordatorios"
            title="Recordatorios"
            description="Si se acerca su cumpleaños o la Navidad, los libros que tienes reservados."
            checked={prefs.reminders}
            onChange={(v) => setPrefs({ ...prefs, reminders: v })}
          />
        </>
      )}
      {status === "activos" && (
        <Row
          title="Probar"
          description="Te manda ahora tu resumen de este mes para ver cómo llega."
          aside={
            <PillButton variant="secondary" disabled={busy} onClick={() => run(sendTestPush, "Enviado: te llegará en unos segundos")}>
              <Send /> Enviarme una prueba
            </PillButton>
          }
        />
      )}
    </CollapsibleGroup>
  )
}
