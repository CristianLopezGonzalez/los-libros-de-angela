import { Navigate, Outlet, ScrollRestoration, useLocation } from "react-router-dom"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { MobileMenuButton } from "@/components/layout/mobile-menu-button"
import { SiteFooter } from "@/components/layout/site-footer"
import { SidebarProvider } from "@/components/ui/sidebar"
import { LogoVariantSwitcher } from "@/components/brand/logo"
import { Toaster } from "@/components/ui/sonner"
import { useAppMode, useModeSkin } from "@/lib/app-mode"
import { readSidebarOpen } from "@/lib/sidebar-state"
import { PUBLIC_PATHS, signedOutOnPurpose, useAuth } from "@/lib/auth"

/** Estructura común de todas las páginas: menú lateral, contenido de la ruta y footer. */
export function AppLayout() {
  const auth = useAuth()
  const location = useLocation()
  const isPublic = PUBLIC_PATHS.includes(location.pathname)
  // Mientras se recupera la sesión guardada (un instante al abrir la app), no se decide nada.
  if (auth.status === "loading" && !isPublic) return <div className="min-h-svh" aria-busy="true" />
  // Sin sesión, todo lleva a «Entrar» (y después vuelve aquí), salvo la ayuda y la información legal.
  if (auth.status === "signedOut" && !isPublic) {
    const back = location.pathname + location.search
    return <Navigate to={back === "/" || signedOutOnPurpose() ? "/entrar" : `/entrar?volver=${encodeURIComponent(back)}`} replace />
  }
  return <SignedInLayout />
}

function SignedInLayout() {
  const mode = useAppMode()
  useModeSkin(mode)
  return (
    <SidebarProvider defaultOpen={readSidebarOpen()} className="flex-wrap bg-transparent">
      <AppSidebar />
      <MobileMenuButton />
      <main className="min-h-svh min-w-0 flex-1 overflow-x-clip px-5 pt-20 pb-10 md:px-10 md:pt-14 lg:px-14">
        <Outlet />
      </main>
      {/* hermano del menú (peer) para alinear su texto con el contenido, plegado o no */}
      <SiteFooter mode={mode} />
      <ScrollRestoration />
      <Toaster />
      {/* TEMPORAL: elegir logo */}
      <LogoVariantSwitcher />
    </SidebarProvider>
  )
}
