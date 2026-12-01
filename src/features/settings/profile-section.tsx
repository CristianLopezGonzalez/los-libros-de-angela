import { ImageUp } from "lucide-react"
import { useRef, useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Avatar } from "@/components/common/avatar"
import { Field } from "@/components/common/form-field"
import { PillButton } from "@/components/common/pill-button"
import { CollapsibleGroup } from "@/components/common/settings-group"
import { useProfile } from "@/lib/data"
import { resizePhoto } from "@/lib/image"

/** Perfil (en Supabase): foto o inicial y nombre. El correo es el de la cuenta y no se cambia aquí. */
export function ProfileSection() {
  const [profile, setProfile] = useProfile()
  const [name, setName] = useState(profile.name)
  const [photo, setPhoto] = useState(profile.photo)
  const [errors, setErrors] = useState<{ name?: string }>({})
  const fileRef = useRef<HTMLInputElement>(null)
  const dirty = name !== profile.name || photo !== profile.photo

  async function onPhoto(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith("image/")) return toast.error("Ese archivo no es una imagen.")
    try {
      setPhoto(await resizePhoto(file))
    } catch {
      toast.error("No se ha podido leer la imagen. Prueba con otra.")
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    if (!name.trim()) next.name = "Escribe tu nombre."
    setErrors(next)
    if (Object.keys(next).length) return
    setProfile({ name: name.trim(), email: profile.email, photo })
    toast.success("Perfil guardado")
  }

  return (
    <CollapsibleGroup title="Perfil" hint="Tu nombre y tu foto" id="ajustes-perfil">
      <form onSubmit={onSubmit} noValidate className="px-5 py-5 sm:px-6">
        <div className="flex items-center gap-4">
          <Avatar name={name} photo={photo} className="size-16 text-[22px]" />
          <div className="flex flex-wrap gap-2">
            <PillButton variant="secondary" onClick={() => fileRef.current?.click()}>
              <ImageUp /> {photo ? "Cambiar foto" : "Subir foto"}
            </PillButton>
            {photo && (
              <PillButton variant="ghost" onClick={() => setPhoto(null)}>
                Quitar foto
              </PillButton>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => onPhoto(e.target.files?.[0])} />
          </div>
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">Si no subes foto, se muestra tu inicial.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field id="perfil-nombre" label="Nombre" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="name" placeholder="Cómo quieres que te vean" />
          <Field id="perfil-correo" label="Correo" type="email" value={profile.email} readOnly className="bg-foreground/[0.03] text-muted-foreground" hint="Es el correo con el que entras. Para cambiarlo, pídeselo a un administrador." />
        </div>
        <div className="mt-5 flex justify-end">
          <PillButton type="submit" disabled={!dirty}>
            Guardar cambios
          </PillButton>
        </div>
      </form>
    </CollapsibleGroup>
  )
}
