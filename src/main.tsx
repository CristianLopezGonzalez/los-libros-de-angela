import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router-dom"

import "./index.css"
import { router } from "@/app/router"
import { TooltipProvider } from "@/components/ui/tooltip"
// Al arrancar: captura el aviso de instalación y registra el service worker (src/lib/pwa.ts).
import "@/lib/pwa"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TooltipProvider delayDuration={300}>
      <RouterProvider router={router} />
    </TooltipProvider>
  </StrictMode>,
)
