import { RotateCcw } from "lucide-react"
import { toast } from "sonner"

import { PillButton } from "@/components/common/pill-button"
import { CollapsibleGroup, Row } from "@/components/common/settings-group"
import { Segmented } from "@/components/common/segmented"
import { useAppearance, type ShelfPaper } from "@/lib/appearance"
import { useReservationRules } from "@/lib/reservations"
import { AccentPicker, ShelfAccentPicker } from "@/features/settings/accent-picker"
import { ThemePicker } from "@/features/settings/theme-picker"

/** Apariencia: color principal, tema y restablecer. */
export function AppearanceSection() {
  const { reset, isDefault, shelfPaper, setShelfPaper } = useAppearance()
  const { isAngela } = useReservationRules()
  return (
    <CollapsibleGroup title="Apariencia" hint="Color de la app y tema claro u oscuro" id="ajustes-apariencia">
      <Row title="Color principal" description="Se usa en el menú, en los títulos y en los elementos seleccionados.">
        <AccentPicker />
      </Row>
      <Row title="Tema" description="Automático sigue el modo claro u oscuro de tu dispositivo.">
        <ThemePicker />
      </Row>
      {isAngela && (
        <>
          <Row title="Color de la Estantería" description="El color de tu diario de lecturas. Puede ser distinto al del resto de la app.">
            <ShelfAccentPicker />
          </Row>
          <Row title="Fondo de la Estantería" description="Papel cálido tiñe la Estantería de tonos crema y madera.">
            <Segmented<ShelfPaper>
              name="shelf-paper"
              label="Fondo de la Estantería"
              value={shelfPaper}
              options={[
                { value: "normal", label: "Normal" },
                { value: "calido", label: "Papel cálido" },
              ]}
              onChange={setShelfPaper}
            />
          </Row>
        </>
      )}
      <Row
        title="Restablecer apariencia"
        description="Vuelve al azul eléctrico, al tema automático y a la Estantería con los colores de la app."
        aside={
          <PillButton
            variant="secondary"
            disabled={isDefault}
            onClick={() => {
              reset()
              toast.success("Apariencia restablecida")
            }}
          >
            <RotateCcw /> Restablecer
          </PillButton>
        }
      />
    </CollapsibleGroup>
  )
}
