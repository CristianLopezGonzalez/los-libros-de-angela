import { Download, Share, SquarePlus } from "lucide-react"
import { useState } from "react"

import { Logo } from "@/components/brand/logo"
import { PillButton } from "@/components/common/pill-button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { installApp, isIOS, usePwa } from "@/lib/pwa"

/**
 * «Instalar app» en el menú. Solo aparece si se puede instalar y aún no está instalada.
 * En Android y en el ordenador instala con un toque; en iPhone explica los dos pasos de Safari.
 */
export function InstallAppItem({ className }: { className?: string }) {
  const { installEvent, installed } = usePwa()
  const [help, setHelp] = useState(false)
  if (installed || (!installEvent && !isIOS)) return null

  return (
    <SidebarMenuItem>
      <SidebarMenuButton tooltip="Instalar app" className={className} onClick={() => (installEvent ? void installApp() : setHelp(true))}>
        <Download />
        <span>Instalar app</span>
      </SidebarMenuButton>
      <Dialog open={help} onOpenChange={setHelp}>
        <DialogContent className="gap-0 rounded-[24px] p-6 sm:max-w-[400px]">
          <Logo className="size-14" />
          <DialogTitle className="mt-4 text-[20px] font-bold tracking-[-0.02em]">Instala la app en tu iPhone</DialogTitle>
          <DialogDescription className="mt-2 text-[15px] leading-relaxed text-pretty">
            Así la tendrás en la pantalla de inicio, como cualquier otra app. Desde Safari:
          </DialogDescription>
          <ol className="mt-5 grid gap-4 text-[15px]">
            <li className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground/[0.06]">
                <Share className="size-[18px]" />
              </span>
              <span>
                Pulsa <strong className="font-semibold">Compartir</strong> en la barra de Safari.
              </span>
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground/[0.06]">
                <SquarePlus className="size-[18px]" />
              </span>
              <span>
                Elige <strong className="font-semibold">Añadir a pantalla de inicio</strong> y pulsa Añadir.
              </span>
            </li>
          </ol>
          <PillButton className="mt-6 h-11 w-full" onClick={() => setHelp(false)}>
            Entendido
          </PillButton>
        </DialogContent>
      </Dialog>
    </SidebarMenuItem>
  )
}
