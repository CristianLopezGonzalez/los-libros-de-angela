/* Avisos push dentro del service worker (lo importa el que genera Workbox: ver vite.config.ts). */

self.addEventListener("push", (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { body: event.data ? event.data.text() : "" }
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "Los libros de Angela", {
      body: data.body || "",
      icon: "/logo-192.png",
      badge: "/favicon-64.png",
      lang: "es",
      tag: "resumen-mensual",
      data: { url: data.url || "/" },
    }),
  )
})

// Al tocar el aviso: vuelve a la app si ya está abierta o la abre.
self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      const open = wins.find((w) => w.url.startsWith(self.location.origin))
      if (open) {
        open.navigate(url)
        return open.focus()
      }
      return self.clients.openWindow(url)
    }),
  )
})
