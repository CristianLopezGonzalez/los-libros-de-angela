import { PageHeader } from "@/components/common/page-header"
import { useProfile } from "@/lib/data"
import { AccountSection } from "@/features/settings/account-section"
import { AppearanceSection } from "@/features/settings/appearance-section"
import { NotificationsSection } from "@/features/settings/notifications-section"
import { ProfileSection } from "@/features/settings/profile-section"
import { ReservationsLink } from "@/features/settings/reservations-link"
import { SecuritySection } from "@/features/settings/security-section"

/** Configuración: perfil, apariencia, notificaciones, reservas, seguridad y cuenta. */
export function SettingsPage() {
  const [profile] = useProfile()
  // si el perfil cambia fuera del formulario (por ejemplo al eliminar la cuenta), el formulario se reinicia
  const profileKey = `${profile.name}|${profile.email}|${profile.photo?.length ?? 0}`
  return (
    <article className="max-w-[760px] pb-10">
      <PageHeader title="Configuración" intro="Tu perfil, la apariencia de la app y tu cuenta." />
      <ProfileSection key={profileKey} />
      <AppearanceSection />
      <NotificationsSection />
      <ReservationsLink />
      <SecuritySection />
      <AccountSection />
    </article>
  )
}
