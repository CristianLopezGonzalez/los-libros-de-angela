import { Copy, UserMinus, UserPlus } from "lucide-react"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Avatar } from "@/components/common/avatar"
import { Field } from "@/components/common/form-field"
import { PillButton } from "@/components/common/pill-button"
import { Group } from "@/components/common/settings-group"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { useAuth } from "@/lib/auth"
import { supabase } from "@/lib/supabase"
import { isEmail } from "@/lib/validation"
import { selectClass, iconButton } from "@/components/common/styles"

type Permission = "familia" | "admin" | "angela"
type Person = { key: string; profileId: string | null; name: string; email: string; role: "admin" | "familia"; isAngela: boolean; pending: boolean; token?: string }

const ROLE_LABEL = (p: Person) => (p.isAngela ? "Angela" : p.role === "admin" ? "Administrador" : "Familia y amigos")
/** Enlace que se le pasa a la persona invitada: abre «Crear mi cuenta» con su correo y el código secreto de su invitación. */
const inviteLink = (email: string, token: string) =>
  `${window.location.origin}/crear-cuenta?correo=${encodeURIComponent(email)}&codigo=${encodeURIComponent(token)}`

/** Usuarios (Supabase): invitar, ver quién tiene acceso o invitación pendiente, y quitar el acceso. */
export function UsersSection() {
  const auth = useAuth()
  const me = auth.status === "signedIn" ? auth.session.userId : null
  const [people, setPeople] = useState<Person[] | null>(null)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [permission, setPermission] = useState<Permission>("familia")
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const [profiles, invitations] = await Promise.all([
      supabase.from("profiles").select("id, name, email, role, is_angela").order("created_at"),
      supabase.from("invitations").select("email, name, role, is_angela, token").is("accepted_at", null).order("created_at"),
    ])
    if (profiles.error || invitations.error) {
      toast.error("No se ha podido cargar la lista de personas.")
      return
    }
    setPeople([
      ...profiles.data.map((p) => ({ key: p.id, profileId: p.id, name: p.name || p.email, email: p.email, role: p.role === "admin" ? ("admin" as const) : ("familia" as const), isAngela: p.is_angela, pending: false })),
      ...invitations.data.map((i) => ({ key: `inv-${i.email}`, profileId: null, name: i.name, email: i.email, role: i.role === "admin" ? ("admin" as const) : ("familia" as const), isAngela: i.is_angela, pending: true, token: i.token })),
    ])
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial desde Supabase
    void load()
  }, [load])

  const angelaExists = people?.some((p) => p.isAngela) ?? true
  const admins = people?.filter((p) => p.role === "admin" && !p.pending).length ?? 0

  async function invite(e: FormEvent) {
    e.preventDefault()
    const clean = email.trim().toLowerCase()
    const err: typeof errors = {}
    if (!name.trim()) err.name = "Escribe su nombre."
    if (!isEmail(clean)) err.email = "Escribe un correo válido: con él creará su cuenta."
    else if (people?.some((p) => p.email.toLowerCase() === clean)) err.email = "Esa persona ya tiene acceso o una invitación."
    setErrors(err)
    if (Object.keys(err).length) return
    setBusy(true)
    const { data: created, error } = await supabase.from("invitations").insert({
      email: clean,
      name: name.trim(),
      role: permission === "familia" ? "familia" : "admin",
      is_angela: permission === "angela",
      invited_by: me,
    }).select("token").single()
    setBusy(false)
    if (error) {
      toast.error(error.code === "23505" ? "Ese correo ya tiene una invitación." : "No se ha podido guardar la invitación.")
      return
    }
    await copy(inviteLink(clean, created.token), `Invitación creada para ${name.trim()}`)
    setName("")
    setEmail("")
    setPermission("familia")
    void load()
  }

  async function copy(link: string, title: string) {
    try {
      await navigator.clipboard.writeText(link)
      toast.success(title, { description: "Enlace copiado: envíaselo por WhatsApp o correo para que cree su contraseña." })
    } catch {
      toast.success(title, { description: `Envíale este enlace: ${link}` })
    }
  }

  async function remove(p: Person) {
    const { error } = p.pending
      ? await supabase.from("invitations").delete().eq("email", p.email)
      : await supabase.rpc("admin_remove_user", { target: p.profileId ?? "" })
    if (error) {
      const m = error.message
      toast.error(
        m.includes("last_admin") ? "Tiene que quedar al menos un administrador." : m.includes("cannot_remove_angela") ? "La cuenta de Angela no se puede quitar." : "No se ha podido quitar el acceso.",
      )
      return
    }
    toast.success(p.pending ? `Invitación de ${p.name} cancelada` : `${p.name} ya no tiene acceso`)
    void load()
  }

  return (
    <Group title="Usuarios" id="admin-usuarios">
      <form onSubmit={invite} noValidate className="px-5 py-5 sm:px-6">
        <h3 className="text-[16px] font-semibold tracking-[-0.01em]">Invitar a alguien</h3>
        <p className="mt-1 text-[14px] text-muted-foreground text-pretty">
          Solo las personas invitadas pueden crear una cuenta. Al invitar se copia un enlace para que se lo envíes.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1.3fr_auto] sm:items-start">
          <Field id="inv-nombre" label="Nombre" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="off" />
          <Field id="inv-correo" label="Correo" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoComplete="off" />
          <div className="grid content-start gap-1.5">
            <label htmlFor="inv-rol" className="text-[14px] font-medium">
              Permisos
            </label>
            <select id="inv-rol" value={permission} onChange={(e) => setPermission(e.target.value as Permission)} className={selectClass}>
              <option value="familia">Familia y amigos</option>
              <option value="admin">Administrador</option>
              {!angelaExists && <option value="angela">Angela (administradora)</option>}
            </select>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <PillButton type="submit" disabled={busy}>
            <UserPlus /> {busy ? "Invitando…" : "Invitar"}
          </PillButton>
        </div>
      </form>
      {people === null ? (
        <p className="border-t border-border px-5 py-4 text-[14px] text-muted-foreground sm:px-6">Cargando…</p>
      ) : (
        <ul aria-label="Personas con acceso">
          {people.map((p) => {
            const locked = p.profileId === me || p.isAngela || (p.role === "admin" && !p.pending && admins <= 1)
            return (
              <li key={p.key} className="flex items-center gap-3 border-t border-border px-5 py-3.5 sm:px-6">
                <Avatar name={p.name} photo={null} className="size-10 text-[15px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-medium">
                    {p.name}
                    {p.profileId === me && <span className="font-normal text-muted-foreground"> (tú)</span>}
                  </p>
                  <p className="truncate text-[13px] text-muted-foreground">{p.email}</p>
                </div>
                <span className="hidden shrink-0 rounded-full bg-foreground/[0.06] px-2.5 py-1 text-[12px] font-medium sm:inline">{ROLE_LABEL(p)}</span>
                {p.pending && (
                  <>
                    <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[12px] font-medium text-primary">Invitado</span>
                    <button type="button" className={iconButton} onClick={() => p.token && copy(inviteLink(p.email, p.token), `Enlace de ${p.name}`)} aria-label={`Copiar el enlace de invitación de ${p.name}`} title="Copiar enlace">
                      <Copy />
                    </button>
                  </>
                )}
                <ConfirmDialog
                  destructive
                  trigger={
                    <button type="button" className={iconButton} disabled={locked} aria-label={p.pending ? `Cancelar la invitación de ${p.name}` : `Quitar acceso a ${p.name}`} title={locked ? "No se puede quitar" : undefined}>
                      <UserMinus />
                    </button>
                  }
                  title={p.pending ? `¿Cancelar la invitación de ${p.name}?` : `¿Quitar el acceso a ${p.name}?`}
                  description={
                    p.pending ? "Su enlace dejará de servir para crear una cuenta." : "No podrá volver a entrar en la app. Sus reservas se cancelarán y esos libros volverán a estar disponibles."
                  }
                  confirmLabel={p.pending ? "Cancelar invitación" : "Quitar acceso"}
                  onConfirm={() => void remove(p)}
                />
              </li>
            )
          })}
        </ul>
      )}
    </Group>
  )
}
