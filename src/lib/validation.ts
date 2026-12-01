/** Validación básica de correo: algo@dominio.ext (la comprobación real la hará Supabase). */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const isEmail = (value: string) => EMAIL_RE.test(value.trim())
