import { LogOut, Trash2 } from "lucide-react"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { Field } from "@/components/common/form-field"
import { PillButton } from "@/components/common/pill-button"
import { CollapsibleGroup, Row } from "@/components/common/settings-group"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { signOut, useAuth } from "@/lib/auth"
import { supabase } from "@/lib/supabase"

function DeleteAccount() {
  const [typed, setTyped] = useState("")
  return (
    <ConfirmDialog
      trigger={
        <PillButton variant="danger">
          <Trash2 /> Eliminar mi cuenta
        </PillButton>
      }
      title="¿Eliminar tu cuenta?"
      description="Se borrarán tu perfil, tus reservas y tus preferencias. Los libros que tenías reservados volverán a estar disponibles para los demás. No se puede deshacer."
      confirmLabel="Eliminar cuenta"
      destructive
      confirmDisabled={typed.trim().toUpperCase() !== "ELIMINAR"}
      onOpenChange={(open) => !open && setTyped("")}
      onConfirm={async () => {
        const { error } = await supabase.rpc("delete_own_account")
        if (error) {
          toast.error(error.message.includes("angela_cannot_delete") ? "La cuenta de Angela no se puede borrar desde aquí." : error.message.includes("last_admin") ? "Eres el único administrador: nombra a otro antes de borrar tu cuenta." : "No se ha podido eliminar la cuenta. Vuelve a probar.")
          return
        }
        await signOut()
        toast.success("Cuenta eliminada", { description: "Tus datos y tus reservas se han borrado." })
      }}
    >
      <Field id="eliminar-confirmar" label='Escribe "ELIMINAR" para confirmar' value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
    </ConfirmDialog>
  )
}

/** Cuenta: cerrar sesión y eliminar la cuenta. */
export function AccountSection() {
  const auth = useAuth()
  const session = auth.status === "signedIn" ? auth.session : null
  const navigate = useNavigate()
  async function leave() {
    await signOut()
    navigate("/entrar", { replace: true })
    toast("Has cerrado sesión", { description: "Hasta pronto." })
  }
  return (
    <CollapsibleGroup title="Cuenta" hint="Cerrar sesión o eliminar tu cuenta" id="ajustes-cuenta">
      <Row
        title="Cerrar sesión"
        description={session ? `Has entrado como ${session.email}. Cierra la sesión en este dispositivo.` : "Cierra la sesión en este dispositivo."}
        aside={
          <PillButton variant="secondary" onClick={leave}>
            <LogOut /> Cerrar sesión
          </PillButton>
        }
      />
      <Row
        title="Eliminar mi cuenta"
        description={
          <>
            Borra tu cuenta y todos tus datos. Más información en la{" "}
            <Link to="/privacidad" className="text-foreground underline underline-offset-4">
              política de privacidad
            </Link>
            .
          </>
        }
        aside={<DeleteAccount />}
      />
    </CollapsibleGroup>
  )
}
