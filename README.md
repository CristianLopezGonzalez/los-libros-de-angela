# Los libros de Angela

Lista privada de libros que a Angela le haría ilusión recibir. Sus amigos y familiares reservan uno para regalárselo, sin que ella sepa cuál. El producto está descrito en [PRODUCT.md](PRODUCT.md).

## Puesta en marcha

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run build    # comprobación de tipos + compilación de producción
npm run lint     # oxlint con las reglas de React
```

Si el servidor de desarrollo da errores raros después de instalar una librería («Invalid hook call», estilos que no aparecen), reinícialo con `npx vite --force` para limpiar su caché.

## Tecnología

React 19 + TypeScript, Vite, Tailwind CSS 4, shadcn/ui, React Router, Motion, Lucide, Sonner (avisos) y PWA (`vite-plugin-pwa`). Más adelante, Supabase para cuentas y datos.

## Estructura

```
src/
  app/                 Arranque de la app
    router.tsx           todas las rutas
    app-layout.tsx       estructura común: menú, contenido y footer
  components/
    ui/                  componentes de shadcn/ui (generados: no editar salvo ajustes de estilo)
    layout/              piezas fijas de la página: menú lateral, botón de menú móvil, footer
    common/              componentes reutilizables: botones, campos, diálogo de confirmación, portada...
  features/            Una carpeta por funcionalidad, con su página y sus secciones
    home/  settings/  admin/  reservations/  collections/  info/  errors/
  hooks/               hooks genéricos (por ejemplo, saber si la pantalla es de móvil)
  lib/                 lógica sin interfaz: datos, apariencia, validación, fechas, imágenes
```

**Dónde va cada cosa nueva**

- Una **página nueva**: `src/features/<funcionalidad>/<nombre>-page.tsx` y su ruta en `src/app/router.tsx`.
- Una **sección** de una página: un archivo propio dentro de la misma carpeta de la funcionalidad.
- Un componente que se use en **dos funcionalidades o más**: `src/components/common/`.
- Lógica **sin JSX** (cálculos, formatos, acceso a datos): `src/lib/`.

## Reglas del código

Siguen las guías oficiales de React ([react.dev/reference/rules](https://react.dev/reference/rules), [Thinking in React](https://react.dev/learn/thinking-in-react), [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)).

1. **Un componente, una responsabilidad.** Si un archivo crece mucho o hace varias cosas, se divide.
2. **Render puro.** Nada de `new Date()`, `Math.random()` o modificar variables de fuera mientras se pinta. Lo que dependa del momento se calcula en un evento o en el inicializador de `useState` (por ejemplo, `startOfToday` en Fechas especiales). Las listas fijas se calculan una vez fuera del componente (por ejemplo, las letras del titular).
3. **Efectos solo para sincronizar con algo externo** (el DOM, `localStorage`, el sistema). Lo que se puede calcular a partir del estado se calcula al pintar; lo que provoca el usuario va en el manejador del evento.
4. **Estado mínimo.** No se guarda lo que se puede deducir. Para reiniciar un formulario cuando cambian sus datos de origen se usa `key` (ver `ProfileSection` en `settings-page.tsx`).
5. **Hooks personalizados** con nombre `useAlgo` solo si usan otros hooks (`useAppearance`, `useProfile`, `useCategories`...).
6. **Claves estables** en las listas: un id de los datos, nunca la posición.
7. **Accesibilidad:** cada control tiene nombre (también los iconos del menú plegado), los campos enlazan su error con `aria-describedby` y las acciones destructivas piden confirmación con `ConfirmDialog`.
8. **Textos en español** y escritos para la familia: claros y sin jerga.

`npm run lint` comprueba las reglas de los hooks, las dependencias de los efectos y las claves de las listas.

## Datos (modo de prueba)

Hasta conectar Supabase, los datos viven en `localStorage`:

- `src/lib/local-store.ts`: almacén compartido entre componentes y pestañas (`useSyncExternalStore`).
- `src/lib/data.ts`: un hook por futura tabla (`useProfile`, `useBooks`, `useReservations`, `useUsers`, `useSpecialDates`, `useCollections`...).
- `src/lib/reservations.ts`: las reglas de las reservas en un único sitio (`useReservationRules`), incluida la de que Angela nunca ve qué está reservado.
- En modo de prueba, el selector «Ver como: Familia y amigos / Angela» cambia quién está mirando.

Para pasar a Supabase se sustituye la implementación de esos hooks; las pantallas no cambian.

## Apariencia

- Color principal y tema (claro, oscuro o automático) en `src/lib/appearance.ts`. `index.html` aplica lo guardado antes de pintar para que no haya parpadeo.
- Tokens de color en `src/index.css`: `--brand` y `--brand-dark` por cada color, y variables `--glass-*` para el menú flotante.
- Portadas en `public/covers/` (WebP 480×720, nombre = título), listadas en `src/lib/covers.ts`.
