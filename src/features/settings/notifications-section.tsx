import { CollapsibleGroup, SwitchRow } from "@/components/common/settings-group"
import { useNotificationPrefs } from "@/lib/data"
import { useReservationRules } from "@/lib/reservations"

/**
 * Preferencias de avisos. Cada uno ve los suyos: la familia, libros nuevos y recordatorios de lo que ha reservado;
 * Angela, las salidas de su calendario y su reto de lectura (nunca nada sobre reservas).
 */
export function NotificationsSection() {
  const [prefs, setPrefs] = useNotificationPrefs()
  const { isAngela } = useReservationRules()
  return (
    <CollapsibleGroup title="Notificaciones" hint="Qué avisos quieres recibir" id="ajustes-notificaciones">
      {isAngela ? (
        <>
          <SwitchRow
            id="notif-salidas"
            title="Salidas del calendario"
            description="Avísame el día que sale un libro de mi calendario."
            checked={prefs.releases ?? true}
            onChange={(v) => setPrefs({ ...prefs, releases: v })}
          />
          <SwitchRow
            id="notif-reto"
            title="Reto de lectura"
            description="Recuérdame cómo voy con el reto del año una vez al mes."
            checked={prefs.readingGoal ?? true}
            onChange={(v) => setPrefs({ ...prefs, readingGoal: v })}
          />
        </>
      ) : (
        <>
          <SwitchRow id="notif-nuevos" title="Libros nuevos" description="Avísame cuando Angela publique un libro en la lista." checked={prefs.newBooks} onChange={(v) => setPrefs({ ...prefs, newBooks: v })} />
          <SwitchRow
            id="notif-recordatorios"
            title="Recordatorios"
            description="Recuérdame los libros que he reservado cuando se acerque su cumpleaños o la Navidad."
            checked={prefs.reminders}
            onChange={(v) => setPrefs({ ...prefs, reminders: v })}
          />
        </>
      )}
    </CollapsibleGroup>
  )
}
