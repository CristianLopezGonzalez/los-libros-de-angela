import { useEffect } from "react"
import { toast } from "sonner"

import { applyUpdate, usePwa } from "@/lib/pwa"

const TOAST_ID = "version-nueva"

/** Cuando se publica una versión nueva, lo avisa con un botón para actualizar (no se recarga sola). */
export function UpdatePrompt() {
  const { updateReady } = usePwa()

  useEffect(() => {
    if (!updateReady) return
    toast("Hay una versión nueva de la app", {
      id: TOAST_ID,
      duration: Infinity,
      action: { label: "Actualizar", onClick: () => void applyUpdate() },
    })
  }, [updateReady])

  return null
}
