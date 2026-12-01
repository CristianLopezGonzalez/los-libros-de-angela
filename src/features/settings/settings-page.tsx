import { PageHeader } from "@/components/common/page-header"
import { useProfile } from "@/lib/data"
import { AccountSection } from "@/features/settings/account-section"
import { AppearanceSection } from "@/features/settings/appearance-section"
import { NotificationsSection } from "@/features/settings/notifications-section"
import { ProfileSection } from "@/features/settings/profile-section"
import { SecuritySection } from "@/features/settings/security-section"

/** Configuración: perfil, apariencia, notificaciones, seguridad y cuenta, cada una en un desplegable. */
export function SettingsPage() {
  const [profile] = useProfile()
  // si el perfil cambia fuera del formulario (por ejemplo al eliminar la cuenta), el formulario se reinicia
  const profileKey = `${profile.name}|${profile.email}|${profile.photo?.length ?? 0}`
  return (
    <article className="max-w-[760px] pb-10">
      <PageHeader title="Configuración" intro="Tu perfil, la apariencia de la app y tu cuenta." />
      <div className="mt-8 grid gap-3">
        <ProfileSection key={profileKey} />
        <AppearanceSection />
        <NotificationsSection />
        <SecuritySection />
        <AccountSection />
      </div>
    </article>
  )
}
