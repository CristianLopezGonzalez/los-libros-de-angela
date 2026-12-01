/**
 * El componente Sidebar guarda si el menú está abierto en la cookie "sidebar_state".
 * Esta función la lee al arrancar. Abierto por defecto (decisión de producto).
 */
export function readSidebarOpen(): boolean {
  const match = document.cookie.match(/(?:^|; )sidebar_state=(true|false)/)
  return match ? match[1] === "true" : true
}
