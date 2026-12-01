import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

type PillButtonProps = { variant?: "primary" | "secondary" | "danger" | "ghost" } & ComponentProps<"button">

const base =
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-medium transition-[background-color,transform,opacity] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:active:scale-100 [&_svg]:size-4"

const variants: Record<NonNullable<PillButtonProps["variant"]>, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-foreground/[0.06] text-foreground hover:bg-foreground/[0.1]",
  danger: "border border-destructive/30 text-destructive hover:bg-destructive/[0.08]",
  ghost: "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
}

/** Botón redondeado de la app. Por defecto type="button" para no enviar formularios sin querer. */
export function PillButton({ variant = "primary", className, ...props }: PillButtonProps) {
  return <button type="button" {...props} className={cn(base, variants[variant], className)} />
}
