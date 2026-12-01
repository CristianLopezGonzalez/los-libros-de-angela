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

React 19 + TypeScript, Vite, Tailwind CSS 4, shadcn/ui, React Router, Motion, Lucide, Sonner (avisos), FullCalendar (vista de calendario) y PWA (`vite-plugin-pwa`). Cuentas, datos y fotos en **Supabase**; publicada en **Vercel**.

## Estructura

```
src/
  app/                 Arranque de la app
    router.tsx           todas las rutas
    app-layout.tsx       estructura común: menú, contenido y footer
  components/
    ui/                  componentes de shadcn/ui (generados: no editar salvo ajustes de estilo)
    layout/              piezas fijas de la página: menú lateral, botón de menú móvil, footer
    common/              componentes reutilizables: botones, campos, diálogo de confirmación, portada, estilos compartidos...
    brand/               el logo
  features/            Una carpeta por funcionalidad, con su página y sus secciones
    auth/  home/  collections/  reservations/  releases/  shelf/  settings/  admin/  info/  errors/
  hooks/               hooks genéricos (por ejemplo, saber si la pantalla es de móvil)
  lib/                 lógica sin interfaz: datos, sesión, lectura, apariencia, validación, fechas, imágenes
supabase/
  migrations/          esquema de la base de datos y sus reglas de seguridad (RLS), en orden
  templates/           plantillas de los correos (confirmar cuenta, recuperar y cambio de contraseña)
  functions/           funciones de servidor (resumen-mensual: avisos push); sus secretos en functions/.env (fuera de git)
  config.jsonc         ajustes de Auth/Storage; los secretos van en supabase/.env (fuera de git)
branding/              logo original (SVG) y su PNG grande; los tamaños de la web están en public/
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

## Datos

Todo vive en Supabase. Las reglas de quién puede ver y cambiar qué están en la base de datos (RLS), no en las pantallas: la app no se fía del navegador.

- `src/lib/data.ts`: los tipos del modelo (`Book`, `Reading`, `Release`...) y los hooks que usan las pantallas (`useBooks`, `useReleases`, `useProfile`...).
- `src/lib/remote-store.ts`: libros, colecciones, lecturas y notas. `src/lib/remote-lists.ts`: reservas, calendario, fechas especiales, retos y perfil. Las pantallas usan `[lista, setLista]`; cada cambio se ve al momento y se manda a Supabase solo lo que ha cambiado.
- `src/lib/remote-sync.ts`: piezas comunes de esos almacenes (cola de guardado en orden, errores, subida de fotos).
- `src/lib/auth.ts`: sesión, registro con invitación, contraseñas.
- `src/lib/reservations.ts`: las reglas de las reservas en un único sitio (`useReservationRules`), incluida la de que Angela nunca ve qué está reservado.
- `src/lib/reading.ts`: estados de lectura y progreso de la estantería.

Funciones de servidor: `npx supabase functions deploy resumen-mensual --use-api --no-verify-jwt`.

Cambios en la base de datos: una migración nueva en `supabase/migrations/` y `npx supabase db push --remote` (con `--dry-run` antes).

## Publicación

Cada `git push` a `main` se publica en Vercel (https://los-libros-de-angela.vercel.app). Las otras ramas tienen su vista previa. Las variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` y `VITE_VAPID_PUBLIC_KEY` están en Vercel y, para desarrollo, en `.env.local` (fuera de git).

## Apariencia

- Color principal y tema (claro, oscuro o automático) en `src/lib/appearance.ts`. `public/theme-init.js` aplica lo guardado antes de pintar para que no haya parpadeo.
- Tokens de color en `src/index.css`: `--brand` y `--brand-dark` por cada color, y variables `--glass-*` para el menú flotante.
- Portadas decorativas (inicio y pantalla de entrar) en Supabase Storage, bucket `decoracion/portadas` (WebP 480×720), listadas en `src/lib/covers.ts`.
