import { ArrowLeft, Eye, EyeOff, MailCheck } from "lucide-react"
import { useState, type FormEvent, type ReactNode } from "react"
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { Field } from "@/components/common/form-field"
import { PillButton } from "@/components/common/pill-button"
import { AuthLayout } from "@/features/auth/auth-layout"
import { acceptInvitation, MIN_PASSWORD, requestPasswordReset, setNewPassword, signIn, useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"
import { isEmail } from "@/lib/validation"

/** Solo se vuelve a rutas internas de la app (nunca a otra web). */
const safeReturn = (to: string | null) => (to && to.startsWith("/") && !to.startsWith("//") && !to.includes("\\") ? to : "/")

const submitClass = "h-12 w-full text-[15px]"
const emailProblem = (email: string) =>
  !email.trim() ? "Escribe tu correo." : !isEmail(email) ? "Ese correo no parece completo. Revisa que lleve @ y un punto." : undefined

/* ───────── Entrar ───────── */

export function LoginPage() {
  const auth = useAuth()
  const [params] = useSearchParams()
  const [email, setEmail] = useState(params.get("correo") ?? "")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)
  const back = safeReturn(params.get("volver"))

  // Al entrar (o si ya había sesión), a donde quería ir.
  if (auth.status === "signedIn") return <Navigate to={back} replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next = { email: emailProblem(email), password: password ? undefined : "Escribe tu contraseña." }
    setErrors(next)
    if (next.email) return document.getElementById("entrar-correo")?.focus()
    if (next.password) return document.getElementById("entrar-contrasena")?.focus()
    setBusy(true)
    const result = await signIn(email, password)
    if (!result.ok) {
      setBusy(false)
      setErrors({ form: result.error })
    }
    // Si ha ido bien, el cambio de sesión redirige solo.
  }

  return (
    <AuthLayout title="Entra en la lista" intro="Es privada: solo entra quien Angela invita.">
      <form onSubmit={submit} noValidate className="grid gap-5">
        <Field id="entrar-correo" label="Correo" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <PasswordField
          id="entrar-contrasena"
          label="Contraseña"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          error={errors.password}
          aside={
            <Link to={`/recuperar-contrasena${email.trim() ? `?correo=${encodeURIComponent(email.trim())}` : ""}`} className="text-[13px] font-medium text-primary underline-offset-4 hover:underline">
              ¿La has olvidado?
            </Link>
          }
        />
        {errors.form && <FormError>{errors.form}</FormError>}
        <PillButton type="submit" disabled={busy || auth.status === "loading"} className={submitClass}>
          {busy ? "Entrando…" : "Entrar"}
        </PillButton>
      </form>
      <p className="mt-6 text-[14px] leading-relaxed text-muted-foreground text-pretty">
        ¿Te han invitado y es tu primera vez?{" "}
        <Link to={`/crear-cuenta${email.trim() ? `?correo=${encodeURIComponent(email.trim())}` : ""}`} className="font-medium text-primary underline-offset-4 hover:underline">
          Crea tu contraseña
        </Link>
        . Si no tienes invitación, pídesela a Angela.
      </p>
    </AuthLayout>
  )
}

/* ───────── Crear cuenta (personas invitadas) ───────── */

export function CreateAccountPage() {
  const auth = useAuth()
  const [params] = useSearchParams()
  const [email, setEmail] = useState(params.get("correo") ?? "")
  const [password, setPassword] = useState("")
  const [repeat, setRepeat] = useState("")
  const [errors, setErrors] = useState<{ email?: string; password?: string; repeat?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)
  const [confirmTo, setConfirmTo] = useState<string | null>(null)
  const code = params.get("codigo") ?? ""

  if (auth.status === "signedIn") return <Navigate to="/" replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next = {
      email: emailProblem(email),
      password: password.length < MIN_PASSWORD ? `Necesita al menos ${MIN_PASSWORD} caracteres.` : undefined,
      repeat: repeat !== password ? "Las dos contraseñas no coinciden." : undefined,
    }
    setErrors(next)
    const first = next.email ? "crear-correo" : next.password ? "crear-contrasena" : next.repeat ? "crear-repetir" : null
    if (first) return document.getElementById(first)?.focus()
    setBusy(true)
    const result = await acceptInvitation(email, password, code)
    setBusy(false)
    if (!result.ok) return setErrors({ form: result.error })
    if (result.needsConfirmation) setConfirmTo(email.trim().toLowerCase())
  }

  if (confirmTo)
    return (
      <AuthLayout
        title="Confirma tu correo"
        intro={
          <>
            Te hemos enviado un enlace a <strong className="font-semibold text-foreground">{confirmTo}</strong>. Ábrelo para activar tu cuenta y entrarás directamente. Mira también en spam.
          </>
        }
      >
        <Link to={`/entrar?correo=${encodeURIComponent(confirmTo)}`} className={cn(linkButton, "bg-primary text-primary-foreground hover:bg-primary/90")}>
          Ir a entrar
        </Link>
      </AuthLayout>
    )

  return (
    <AuthLayout title="Te han invitado" intro="Escribe el correo en el que te llegó la invitación y elige tu contraseña.">
      {!code && <FormError>Para crear tu cuenta necesitas el enlace de invitación que te enviaron. Ábrelo desde ese mensaje.</FormError>}
      <form onSubmit={submit} noValidate className="grid gap-5">
        <Field id="crear-correo" label="Correo" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <PasswordField id="crear-contrasena" label="Contraseña" autoComplete="new-password" value={password} onChange={setPassword} error={errors.password} hint={`Al menos ${MIN_PASSWORD} caracteres.`} />
        <PasswordField id="crear-repetir" label="Repite la contraseña" autoComplete="new-password" value={repeat} onChange={setRepeat} error={errors.repeat} />
        {errors.form && <FormError>{errors.form}</FormError>}
        <PillButton type="submit" disabled={busy} className={submitClass}>
          {busy ? "Creando tu cuenta…" : "Crear mi cuenta"}
        </PillButton>
      </form>
      <BackToLogin />
    </AuthLayout>
  )
}

/* ───────── Recuperar contraseña ───────── */

export function ForgotPasswordPage() {
  const [params] = useSearchParams()
  const [email, setEmail] = useState(params.get("correo") ?? "")
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const problem = emailProblem(email)
    setError(problem)
    if (problem) return document.getElementById("recuperar-correo")?.focus()
    setBusy(true)
    const result = await requestPasswordReset(email)
    setBusy(false)
    if (!result.ok) return setError(result.error)
    setSentTo(email.trim().toLowerCase())
  }

  if (sentTo)
    return (
      <AuthLayout
        title="Revisa tu correo"
        intro={
          <>
            Si <strong className="font-semibold text-foreground">{sentTo}</strong> tiene cuenta, te llegará un enlace para crear una contraseña nueva. Puede tardar unos minutos; mira también en spam.
          </>
        }
      >
        <div className="grid gap-3">
          <Link to={`/entrar?correo=${encodeURIComponent(sentTo)}`} className={cn(linkButton, "bg-primary text-primary-foreground hover:bg-primary/90")}>
            Volver a entrar
          </Link>
          <button type="button" onClick={() => setSentTo(null)} className={cn(linkButton, "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground")}>
            Usar otro correo
          </button>
        </div>
      </AuthLayout>
    )

  return (
    <AuthLayout title="¿Has olvidado la contraseña?" intro="Escribe tu correo y te enviaremos un enlace para crear una nueva.">
      <form onSubmit={submit} noValidate className="grid gap-5">
        <Field id="recuperar-correo" label="Correo" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
        <PillButton type="submit" disabled={busy} className={submitClass}>
          <MailCheck /> {busy ? "Enviando…" : "Enviarme el enlace"}
        </PillButton>
      </form>
      <BackToLogin />
    </AuthLayout>
  )
}

/* ───────── Contraseña nueva (desde el enlace del correo) ───────── */

export function NewPasswordPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState("")
  const [repeat, setRepeat] = useState("")
  const [errors, setErrors] = useState<{ password?: string; repeat?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next = {
      password: password.length < MIN_PASSWORD ? `Necesita al menos ${MIN_PASSWORD} caracteres.` : undefined,
      repeat: repeat !== password ? "Las dos contraseñas no coinciden." : undefined,
    }
    setErrors(next)
    if (next.password) return document.getElementById("nueva-contrasena")?.focus()
    if (next.repeat) return document.getElementById("nueva-repetir")?.focus()
    setBusy(true)
    const result = await setNewPassword(password)
    setBusy(false)
    if (!result.ok) return setErrors({ form: result.error })
    toast.success("Contraseña cambiada", { description: "Ya has entrado con la nueva." })
    navigate("/", { replace: true })
  }

  const email = auth.status === "signedIn" ? auth.session.email : null
  return (
    <AuthLayout
      title="Crea una contraseña nueva"
      intro={<>Elige una que no uses en otras webs{email ? <> para <strong className="font-semibold text-foreground">{email}</strong></> : null}.</>}
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        <PasswordField id="nueva-contrasena" label="Contraseña" autoComplete="new-password" value={password} onChange={setPassword} error={errors.password} hint={`Al menos ${MIN_PASSWORD} caracteres.`} />
        <PasswordField id="nueva-repetir" label="Repite la contraseña" autoComplete="new-password" value={repeat} onChange={setRepeat} error={errors.repeat} />
        {errors.form && <FormError>{errors.form}</FormError>}
        <PillButton type="submit" disabled={busy || auth.status === "loading"} className={submitClass}>
          {busy ? "Guardando…" : "Guardar y entrar"}
        </PillButton>
      </form>
      <BackToLogin />
    </AuthLayout>
  )
}

/* ───────── Piezas ───────── */

const linkButton =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-4 text-[15px] font-medium transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98] motion-reduce:active:scale-100"

type PasswordFieldProps = {
  id: string
  label: string
  autoComplete: string
  value: string
  onChange: (v: string) => void
  error?: string
  hint?: string
  aside?: ReactNode
}

/** Contraseña con botón para verla (útil en el móvil, donde es fácil equivocarse al teclear). */
function PasswordField({ id, label, autoComplete, value, onChange, error, hint, aside }: PasswordFieldProps) {
  const [shown, setShown] = useState(false)
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className="grid content-start gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-medium">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input
          id={id}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="h-11 w-full rounded-[12px] border border-input bg-background pr-12 pl-3.5 text-[15px] outline-none transition-[border-color,box-shadow] duration-150 ease-out focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 aria-invalid:border-destructive aria-invalid:ring-destructive/15"
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-pressed={shown}
          aria-label={shown ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-[12px] text-muted-foreground transition-colors duration-150 hover:text-foreground [&_svg]:size-[18px]"
        >
          {shown ? <EyeOff /> : <Eye />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="text-[13px] text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[13px] text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-[12px] bg-destructive/10 px-4 py-3 text-[14px] leading-relaxed text-destructive">
      {children}
    </p>
  )
}

function BackToLogin() {
  return (
    <Link to="/entrar" className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-muted-foreground transition-colors hover:text-foreground">
      <ArrowLeft className="size-4" /> Volver a entrar
    </Link>
  )
}
