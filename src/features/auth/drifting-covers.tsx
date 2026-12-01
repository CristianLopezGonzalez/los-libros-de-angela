import { COVERS, coverSrc } from "@/lib/covers"

/** Siete columnas de portadas; cada una empieza en un libro distinto para que no se repitan en fila. */
const COLUMNS = 7
/** Velocidad de cada columna (segundos por vuelta): distintas para que el movimiento no sea un bloque. */
const DURATIONS = [46, 38, 52, 42, 49, 40, 55]
const PER_COLUMN = 6
const columns = Array.from({ length: COLUMNS }, (_, c) => ({
  id: `columna-${c + 1}`,
  up: c % 2 === 0,
  duration: DURATIONS[c],
  covers: Array.from({ length: PER_COLUMN }, (_, i) => COVERS[(c * 4 + i * 3) % COVERS.length]),
}))

/**
 * Portadas en columnas inclinadas en diagonal que se deslizan sin parar,
 * una columna hacia arriba y la siguiente hacia abajo. Cada columna lleva dos copias
 * iguales seguidas, así el bucle no tiene salto. Con «reducir movimiento» se quedan quietas.
 */
export function DriftingCovers() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute top-1/2 left-1/2 flex w-[max(160%,900px)] -translate-x-1/2 -translate-y-1/2 -rotate-[14deg] gap-4 sm:gap-5">
        {columns.map((column) => (
          <div key={column.id} className="min-w-0 flex-1">
            <div
              className={column.up ? "cover-drift-up" : "cover-drift-down"}
              style={{ animationDuration: `${column.duration}s` }}
            >
              {["copia-a", "copia-b"].map((copy) => (
                <div key={copy} className="flex flex-col gap-4 pb-4 sm:gap-5 sm:pb-5">
                  {column.covers.map((cover) => (
                    <img
                      key={`${copy}-${cover.slug}`}
                      src={coverSrc(cover.slug)}
                      alt=""
                      width={480}
                      height={720}
                      decoding="async"
                      className="aspect-[2/3] w-full rounded-[3px_7px_7px_3px] object-cover shadow-[0_14px_30px_-10px_rgb(0_0_0/0.6)]"
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {/* Velo oscuro: las portadas quedan como fondo y el nombre se lee encima */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--footer-bg)_6%,color-mix(in_oklab,var(--footer-bg)_60%,transparent)_40%,color-mix(in_oklab,var(--footer-bg)_35%,transparent))]" />
    </div>
  )
}
