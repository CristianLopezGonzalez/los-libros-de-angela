import { BarChart3, BookmarkCheck, BookOpen, BookPlus, CalendarDays, Gift, Library, LibraryBig, PanelLeftClose, PanelLeftOpen, Settings, ShieldCheck, type LucideIcon } from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { useCategories } from "@/lib/categories"
import { useAppMode, type AppMode } from "@/lib/app-mode"
import { useReservationRules } from "@/lib/reservations"
import { cn } from "@/lib/utils"

/** Estilo común de cada opción del menú (abierto, plegado a iconos y móvil). */
const itemClass =
  "h-9 rounded-[10px] px-2.5 text-[14px] text-sidebar-foreground/85 transition-[background-color,color,transform,width,height,padding] duration-150 ease-out active:scale-[0.98] motion-reduce:active:scale-100 hover:bg-foreground/[0.06] hover:text-foreground data-active:bg-primary/10 data-active:font-normal data-active:text-sidebar-foreground/85 data-active:hover:bg-primary/[0.14] max-md:h-11 max-md:text-[15px] [&_svg]:size-[18px]! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&>span]:hidden"

/** Opciones fijas de la parte de abajo del menú. */
const MANAGEMENT_ITEMS: { to: string; label: string; Icon: LucideIcon }[] = [
  { to: "/administracion", label: "Administración", Icon: ShieldCheck },
  { to: "/configuracion", label: "Configuración", Icon: Settings },
]

type NavItemProps = { to: string; label: string; Icon: LucideIcon; exact?: boolean; state?: unknown }

/**
 * Una opción del menú. Lleva aria-label porque al plegar el menú el texto se oculta
 * y el enlace se quedaría sin nombre para los lectores de pantalla.
 */
function NavItem({ to, label, Icon, exact = false, state }: NavItemProps) {
  const { pathname } = useLocation()
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild tooltip={label} isActive={pathname === to || (!exact && to !== "/" && pathname.startsWith(`${to}/`))} className={itemClass}>
        <NavLink to={to} state={state} aria-label={label} onClick={() => isMobile && setOpenMobile(false)}>
          <Icon />
          <span>{label}</span>
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function BrandLink() {
  const { isMobile, setOpenMobile } = useSidebar()
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton asChild size="lg" tooltip="Inicio" className="h-12 rounded-[12px] hover:bg-foreground/[0.06]">
          <NavLink to="/" onClick={() => isMobile && setOpenMobile(false)} aria-label="Inicio: Los libros de Angela">
            <span className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.15)]">
              <Library className="size-[18px]" />
            </span>
            <span className="truncate text-[15px] font-semibold tracking-[-0.01em]">Los libros de Angela</span>
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

/** Botón para plegar el menú a iconos o desplegarlo (solo en ordenador). */
function CollapseToggle() {
  const { state, toggleSidebar } = useSidebar()
  const collapsed = state === "collapsed"
  const label = collapsed ? "Desplegar menú" : "Plegar menú"
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          onClick={toggleSidebar}
          aria-label={label}
          aria-expanded={!collapsed}
          tooltip="Desplegar menú"
          className={`${itemClass} text-muted-foreground`}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          <span>{label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

const groupLabelClass = "text-[12px] font-medium text-muted-foreground"

type Mode = AppMode
const MODES: { value: Mode; label: string; to: string; Icon: LucideIcon }[] = [
  { value: "deseos", label: "Deseos", to: "/", Icon: Gift },
  { value: "estanteria", label: "Estantería", to: "/estanteria/leyendo", Icon: LibraryBig },
]

/** Cambiar de modo (solo Angela). Abierto: dos pestañas. Plegado a iconos: un botón que lleva al otro modo. */
function ModeSwitch({ mode }: { mode: Mode }) {
  const { isMobile, setOpenMobile } = useSidebar()
  const other = MODES.find((m) => m.value !== mode)!
  const close = () => isMobile && setOpenMobile(false)
  return (
    <>
      <nav aria-label="Modo" className="mx-2 mt-1 grid grid-cols-2 gap-1 rounded-[12px] bg-foreground/[0.06] p-1 group-data-[collapsible=icon]:hidden">
        {MODES.map((m) => (
          <NavLink
            key={m.value}
            to={m.to}
            onClick={close}
            aria-current={m.value === mode ? "page" : undefined}
            className={cn(
              "flex h-8 items-center justify-center gap-1.5 rounded-[9px] text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 ease-out [&_svg]:size-4",
              m.value === mode ? "bg-card text-foreground shadow-[0_1px_3px_rgb(0_0_0/0.12)]" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <m.Icon /> {m.label}
          </NavLink>
        ))}
      </nav>
      <SidebarMenu className="hidden group-data-[collapsible=icon]:flex">
        <SidebarMenuItem>
          <SidebarMenuButton asChild tooltip={`Ir a ${other.label}`} className={itemClass}>
            <NavLink to={other.to} aria-label={`Ir a ${other.label}`}>
              <other.Icon />
              <span>Ir a {other.label}</span>
            </NavLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </>
  )
}

export function AppSidebar() {
  const { isMobile } = useSidebar()
  const categories = useCategories()
  const { isAngela } = useReservationRules()
  const mode = useAppMode()

  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarHeader className="p-2 pb-1">
        <BrandLink />
        {isAngela && <ModeSwitch mode={mode} />}
      </SidebarHeader>

      <SidebarContent>
        {mode === "deseos" ? (
          <>
            <SidebarGroup className="px-2">
              <SidebarGroupLabel className={groupLabelClass}>Deseos</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  {categories.map(({ id, slug, label, Icon }) => (
                    <NavItem key={id} to={`/coleccion/${slug}`} label={label} Icon={Icon} />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className="px-2">
              <SidebarGroupLabel className={groupLabelClass}>Novedades</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  <NavItem to="/calendario" label="Calendario de salidas" Icon={CalendarDays} />
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {/* Lo que cada persona ha reservado para regalar (Angela también puede reservarse libros). */}
            <SidebarGroup className="px-2">
              <SidebarGroupLabel className={groupLabelClass}>Regalos</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  <NavItem to="/mis-reservas" label="Mis reservas" Icon={BookmarkCheck} />
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        ) : (
          <SidebarGroup className="px-2">
            <SidebarGroupLabel className={groupLabelClass}>Mis lecturas</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                <NavItem to="/estanteria/leyendo" label="Leyendo ahora" Icon={BookOpen} />
                <NavItem to="/estanteria" label="Mi estantería" Icon={LibraryBig} exact />
                <NavItem to="/estanteria/estadisticas" label="Estadísticas" Icon={BarChart3} />
                <NavItem to="/estanteria/nuevo" label="Añadir libro" Icon={BookPlus} state={{ fromShelf: true }} />
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        <SidebarGroup className="mt-auto px-2">
          <SidebarGroupLabel className={groupLabelClass}>Gestión</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {MANAGEMENT_ITEMS.map((item) => (
                <NavItem key={item.to} {...item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {!isMobile && (
        <SidebarFooter className="p-2 pt-0">
          <CollapseToggle />
        </SidebarFooter>
      )}
      <SidebarRail />
    </Sidebar>
  )
}
