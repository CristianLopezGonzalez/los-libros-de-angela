import { Menu } from "lucide-react"

import { useSidebar } from "@/components/ui/sidebar"

/** Botón flotante que abre el menú en el móvil (en ordenador el menú ya está a la vista). */
export function MobileMenuButton() {
  const { isMobile, toggleSidebar, openMobile } = useSidebar()
  if (!isMobile) return null
  return (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-label="Abrir menú"
      aria-expanded={openMobile}
      className="glass-panel fixed top-[max(12px,env(safe-area-inset-top))] left-3 z-20 grid size-11 place-items-center rounded-[14px] text-foreground transition-transform duration-150 ease-out active:scale-95 motion-reduce:active:scale-100"
    >
      <Menu className="size-5" />
    </button>
  )
}
