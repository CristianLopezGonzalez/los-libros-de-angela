import { toast } from "sonner"

import { supabase } from "@/lib/supabase"

/*
 * Piezas comunes de los almacenes sincronizados con Supabase (remote-store.ts y remote-lists.ts):
 * comparar cambios, mandar los guardados en orden, explicar los errores y subir imágenes.
 */

/** Compara dos valores por su contenido (para mandar solo lo que ha cambiado). */
export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Mensaje claro para un error al guardar. */
function explainSaveError(error: unknown) {
  const message = (error as { message?: string })?.message ?? ""
  if (message.includes("book_reserved")) return "No se puede borrar porque alguien ya lo ha reservado."
  if (message.includes("row-level security") || message.includes("permission")) return "No tienes permiso para hacer este cambio."
  return "No se ha podido guardar el cambio. Revisa la conexión y vuelve a probar."
}

/**
 * Cola de guardado: los cambios se mandan en orden, uno detrás de otro.
 * Si uno falla, se avisa y se ejecuta `onError` (normalmente, volver a cargar lo que hay en el servidor).
 */
export function createSaveQueue(onError: () => unknown) {
  let queue: Promise<unknown> = Promise.resolve()
  return {
    add(task: () => Promise<void>) {
      queue = queue.then(task).catch(async (error) => {
        toast.error(explainSaveError(error))
        await onError()
      })
    },
    /** Espera a que se hayan mandado todos los cambios pendientes. */
    settled: () => queue,
  }
}

/** Sube una imagen nueva (data URL) a Storage y devuelve su URL pública. Las URL que ya existen se dejan igual. */
export async function uploadImage(bucket: "book-photos" | "avatars", folder: string, src: string | null) {
  if (!src || !src.startsWith("data:")) return src
  const blob = await (await fetch(src)).blob()
  const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg"
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: blob.type, upsert: false })
  if (error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}
