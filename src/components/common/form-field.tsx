import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type FieldProps = { label: string; id: string; error?: string; hint?: string } & ComponentProps<"input">
type TextAreaFieldProps = { label: string; id: string; hint?: string; hideLabel?: boolean } & ComponentProps<"textarea">

const controlClass =
  "w-full rounded-[12px] border border-input bg-background px-3.5 text-[15px] transition-[border-color,box-shadow] duration-150 ease-out outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 aria-invalid:border-destructive aria-invalid:ring-destructive/15 disabled:cursor-not-allowed disabled:opacity-50"

/** Texto largo (notas, detalles) con la misma etiqueta y ayuda que `Field`. */
export function TextAreaField({ label, id, hint, hideLabel = false, className, ...textarea }: TextAreaFieldProps) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-[14px] font-medium"}>
        {label}
      </label>
      <textarea id={id} rows={3} aria-describedby={hint ? `${id}-hint` : undefined} {...textarea} className={cn(controlClass, "min-h-24 resize-y py-2.5 leading-relaxed", className)} />
      {hint && (
        <p id={`${id}-hint`} className="text-[13px] text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

/** Campo de formulario con etiqueta, ayuda y mensaje de error enlazados para lectores de pantalla. */
export function Field({ label, id, error, hint, className, ...input }: FieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-[14px] font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...input}
        className={cn(controlClass, "h-11", className)}
      />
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
