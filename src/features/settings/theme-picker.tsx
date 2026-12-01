import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react"

import { useAppearance, type Theme } from "@/lib/appearance"

function MiniApp({ dark }: { dark: boolean }) {
  const line = dark ? "bg-white/25" : "bg-black/15"
  return (
    <span className={`flex size-full gap-[6%] p-[7%] ${dark ? "bg-[oklch(0.155_0.004_286)]" : "bg-[oklch(0.975_0.002_286)]"}`}>
      <span className={`flex w-[30%] flex-col gap-[10%] rounded-[6px] p-[6%] ${dark ? "bg-[oklch(0.23_0.005_286)]" : "bg-white shadow-[0_1px_3px_rgb(0_0_0/0.1)]"}`}>
        <span className="h-[9%] w-[55%] rounded-full bg-primary" />
        <span className={`h-[6%] w-[80%] rounded-full ${line}`} />
        <span className={`h-[6%] w-[65%] rounded-full ${line}`} />
        <span className={`h-[6%] w-[72%] rounded-full ${line}`} />
      </span>
      <span className="flex flex-1 flex-col justify-center gap-[8%]">
        <span className={`h-[14%] w-[85%] rounded-full ${dark ? "bg-white/85" : "bg-black/80"}`} />
        <span className="h-[14%] w-[62%] rounded-full bg-primary" />
        <span className={`h-[6%] w-[70%] rounded-full ${line}`} />
      </span>
    </span>
  )
}

const THEMES: { id: Theme; label: string; icon: LucideIcon }[] = [
  { id: "light", label: "Claro", icon: Sun },
  { id: "dark", label: "Oscuro", icon: Moon },
  { id: "system", label: "Automático", icon: Monitor },
]

/** Selector de tema claro, oscuro o automático, con miniatura de cada uno. */
export function ThemePicker() {
  const { theme, setTheme } = useAppearance()
  return (
    <fieldset>
      <legend className="sr-only">Tema</legend>
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {THEMES.map(({ id, label, icon: Icon }) => (
          <label key={id} className="group cursor-pointer">
            <input type="radio" name="theme" value={id} checked={theme === id} onChange={() => setTheme(id)} className="peer sr-only" />
            <span className="block aspect-[4/3] overflow-hidden rounded-[14px] border border-border ring-offset-2 ring-offset-card transition-[transform,box-shadow] duration-200 ease-(--ease-out) group-active:scale-[0.98] peer-checked:border-transparent peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring motion-reduce:transition-none">
              {id === "system" ? (
                <span className="relative block size-full">
                  <MiniApp dark={false} />
                  <span className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]">
                    <MiniApp dark />
                  </span>
                </span>
              ) : (
                <MiniApp dark={id === "dark"} />
              )}
            </span>
            <span className="mt-2.5 flex items-center justify-center gap-1.5 text-[14px] text-muted-foreground group-has-checked:font-medium group-has-checked:text-foreground">
              <Icon className="size-4" />
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
