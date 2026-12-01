import { Download, ExternalLink, Share, SquarePlus } from "lucide-react"
import { useState } from "react"

import { Logo } from "@/components/brand/logo"
import { PillButton } from "@/components/common/pill-button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { installApp, isIOS, isSamsungInternet, openInChromeUrl, usePwa } from "@/lib/pwa"

/**
 * «Instalar app» en el menú. Solo aparece si se puede instalar y aún no está instalada.
 * En Android (Chrome) y en el ordenador instala con un toque; en iPhone explica los dos pasos de Safari;
 * en Samsung Internet propone abrirla en Chrome (su instalación la bloquea Play Protect).
 */
export function InstallAppItem({ className }: { className?: string }) {
  const { installEvent, installed } = usePwa()
  const [help, setHelp] = useState(false)
  if (installed || (!installEvent && !isIOS && !isSamsungInternet)) return null
  const guided = isIOS || isSamsungInternet

  return (
    <SidebarMenuItem>
      <SidebarMenuButton tooltip="Instalar app" className={className} onClick={() => (guided || !installEvent ? setHelp(true) : void installApp())}>
        <Download />
        <span>Instalar app</span>
      </SidebarMenuButton>
      <Dialog open={help} onOpenChange={setHelp}>
        <DialogContent className="gap-0 rounded-[24px] p-6 sm:max-w-[400px]">
          <Logo className="size-14" />
          {isSamsungInternet ? (
            <>
              <DialogTitle className="mt-4 text-[20px] font-bold tracking-[-0.02em]">Instálala desde Chrome</DialogTitle>
              <DialogDescription className="mt-2 text-[15px] leading-relaxed text-pretty">
                Samsung Internet crea la app para una versión antigua de Android y Google Play Protect la bloquea. Desde Chrome se instala bien y sin avisos.
              </DialogDescription>
              <a
                href={openInChromeUrl()}
                className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-[15px] font-semibold text-primary-foreground transition-colors duration-150 ease-out hover:bg-primary/90"
              >
                <ExternalLink className="size-[18px]" /> Abrir en Chrome
              </a>
              <p className="mt-3 text-center text-[13px] text-muted-foreground">Allí, pulsa «Instalar app» en el menú.</p>
            </>
          ) : (
            <>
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
            </>
          )}
          <PillButton variant={isSamsungInternet ? "ghost" : "primary"} className={isSamsungInternet ? "mt-2 h-11 w-full" : "mt-6 h-11 w-full"} onClick={() => setHelp(false)}>
            {isSamsungInternet ? "Ahora no" : "Entendido"}
          </PillButton>
        </DialogContent>
      </Dialog>
    </SidebarMenuItem>
  )
}
