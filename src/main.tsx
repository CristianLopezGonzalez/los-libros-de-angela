import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router-dom"

import "./index.css"
import { router } from "@/app/router"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cleanStart } from "@/lib/clean-start"

// Antes de pintar nada: quita los datos de prueba antiguos de este navegador.
cleanStart()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TooltipProvider delayDuration={300}>
      <RouterProvider router={router} />
    </TooltipProvider>
  </StrictMode>,
)
