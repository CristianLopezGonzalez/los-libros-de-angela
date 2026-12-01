import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { PillButton } from "@/components/common/pill-button"
import { CollapsibleGroup, Row } from "@/components/common/settings-group"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { PasswordForm } from "@/features/settings/password-form"
import { signOut } from "@/lib/auth"

/** Seguridad: contraseña y cerrar sesión en todos los dispositivos. */
export function SecuritySection() {
  const navigate = useNavigate()
  return (
    <CollapsibleGroup title="Seguridad" hint="Contraseña y sesiones abiertas" id="ajustes-seguridad">
      <Row title="Contraseña" description="Cámbiala cuando quieras. Te pediremos la actual para confirmar que eres tú.">
        <PasswordForm />
      </Row>
      <Row
        title="Cerrar sesión en todos los dispositivos"
        description="Útil si has entrado desde un ordenador o un móvil que no es tuyo."
        aside={
          <ConfirmDialog
            trigger={<PillButton variant="secondary">Cerrar en todos</PillButton>}
            title="¿Cerrar la sesión en todos los dispositivos?"
            description="Tendrás que volver a entrar con tu correo y contraseña en cada dispositivo, también en este."
            confirmLabel="Cerrar sesiones"
            onConfirm={async () => {
              await signOut(true)
              navigate("/entrar", { replace: true })
              toast.success("Sesiones cerradas", { description: "Vuelve a entrar con tu correo y contraseña." })
            }}
          />
        }
      />
    </CollapsibleGroup>
  )
}
