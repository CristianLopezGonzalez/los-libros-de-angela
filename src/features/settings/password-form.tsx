import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Field } from "@/components/common/form-field"
import { PillButton } from "@/components/common/pill-button"
import { changePassword, MIN_PASSWORD, useAuth } from "@/lib/auth"

/** Formulario para cambiar la contraseña, con validación en el envío. */
export function PasswordForm() {
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({})
  const [busy, setBusy] = useState(false)
  const auth = useAuth()

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const err: typeof errors = {}
    if (!current) err.current = "Escribe tu contraseña actual."
    if (next.length < MIN_PASSWORD) err.next = `La nueva contraseña necesita al menos ${MIN_PASSWORD} caracteres.`
    else if (next === current) err.next = "La nueva contraseña tiene que ser distinta de la actual."
    if (confirm !== next) err.confirm = "Las dos contraseñas no coinciden."
    setErrors(err)
    if (Object.keys(err).length || auth.status !== "signedIn") return
    setBusy(true)
    const result = await changePassword(auth.session.email, current, next)
    setBusy(false)
    if (!result.ok) {
      setErrors(result.error.includes("actual") ? { current: result.error } : { next: result.error })
      return
    }
    setCurrent("")
    setNext("")
    setConfirm("")
    toast.success("Contraseña cambiada", { description: "La próxima vez entra con la nueva." })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <Field id="pass-actual" label="Contraseña actual" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} error={errors.current} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="pass-nueva" label="Nueva contraseña" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} error={errors.next} hint="Al menos 8 caracteres." />
        <Field id="pass-repetir" label="Repite la nueva contraseña" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
      </div>
      <div className="flex justify-end">
        <PillButton type="submit" disabled={busy}>{busy ? "Cambiando…" : "Cambiar contraseña"}</PillButton>
      </div>
    </form>
  )
}
