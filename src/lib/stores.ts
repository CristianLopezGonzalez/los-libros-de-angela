/**
 * Reconoce la tienda de un enlace por su dominio para enseñar su nombre y su logo.
 * Los logos son los iconos de cada web, guardados en public/stores.
 */
export type Store = { id: string; name: string; logo: string | null }

const KNOWN: { id: string; name: string; logo: string; test: RegExp }[] = [
  // amazon.es, amazon.com, amazon.co.uk… y los enlaces cortos amzn.to / amzn.eu
  { id: "amazon", name: "Amazon", logo: "/stores/amazon.png", test: /(^|\.)amazon\.[a-z.]+$|(^|\.)amzn\.(to|eu)$|(^|\.)a\.co$/ },
  { id: "casa-del-libro", name: "Casa del Libro", logo: "/stores/casa-del-libro.png", test: /(^|\.)casadellibro\.com$/ },
]

/** Normaliza lo que se pega: quita espacios y añade https:// si falta. */
export function normalizeUrl(raw: string) {
  const text = raw.trim()
  if (!text) return ""
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `https://${text}`
}

/** URL válida de una web (http/https con dominio). */
export function parseUrl(raw: string): URL | null {
  try {
    const url = new URL(normalizeUrl(raw))
    if (!/^https?:$/.test(url.protocol) || !url.hostname.includes(".")) return null
    return url
  } catch {
    return null
  }
}

/** Tienda de un enlace: Amazon, Casa del Libro u otra web (con su dominio como nombre). */
export function storeOf(raw: string): Store | null {
  const url = parseUrl(raw)
  if (!url) return null
  const host = url.hostname.toLowerCase().replace(/^www\./, "")
  const known = KNOWN.find((s) => s.test.test(host))
  return known ? { id: known.id, name: known.name, logo: known.logo } : { id: host, name: host, logo: null }
}
