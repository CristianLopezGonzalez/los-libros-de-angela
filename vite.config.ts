import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

/**
 * Política de seguridad de contenidos (CSP) en la versión publicada.
 * Solo se ejecutan scripts de la propia web (ninguno en línea: el del tema está en public/theme-init.js);
 * solo se habla con nuestro Supabase; no se puede meter la web en otra (eso, en las cabeceras del hosting).
 * No se aplica en desarrollo: Vite inyecta scripts en línea propios para recargar en caliente.
 */
function contentSecurityPolicy(supabaseUrl: string): Plugin {
  const supabase = supabaseUrl ? new URL(supabaseUrl).host : '*.supabase.co'
  return {
    name: 'libros-csp',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const csp = [
          "default-src 'self'",
          "script-src 'self'",
          // Estilos en línea: los usan React (style={…}) y Motion para animar.
          "style-src 'self' 'unsafe-inline'",
          `img-src 'self' data: blob: https://${supabase}`,
          // data: porque las fotos se leen desde el navegador antes de subirlas.
          `connect-src 'self' data: blob: https://${supabase} wss://${supabase}`,
          "font-src 'self' data:",
          "worker-src 'self'",
          "manifest-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'",
        ].join('; ')
        return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`)
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        // Las versiones nuevas se avisan con un botón «Actualizar» (src/lib/pwa.ts), no se recargan solas.
        registerType: 'prompt',
        // Avisos push (resumen mensual): los recibe y los muestra public/push-sw.js.
        workbox: { importScripts: ['/push-sw.js'] },
        manifest: {
          id: '/',
          name: 'Los libros de Angela',
          short_name: 'Libros de Angela',
          description: 'La lista de deseos de libros de Angela y su estantería de lecturas.',
          lang: 'es',
          // Fondo claro de la app (pantalla de carga y barra de estado de la app instalada).
          theme_color: '#f6f6f8',
          background_color: '#f6f6f8',
          display: 'standalone',
          start_url: '/',
          icons: [
            { src: '/logo-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/logo-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/logo-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
      contentSecurityPolicy(env.VITE_SUPABASE_URL ?? ''),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
  }
})
