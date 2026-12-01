import { Skeleton } from "@/components/ui/skeleton"

/** Mientras llegan los libros de Supabase: el título y unas portadas en gris, con la misma forma que la página. */
export function PageLoading({ label = "Cargando libros…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="pb-10">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-11 w-[min(320px,70%)] rounded-[12px]" />
      <Skeleton className="mt-4 h-5 w-32 rounded-full" />
      <div className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-x-5 gap-y-9 sm:grid-cols-[repeat(auto-fill,minmax(170px,1fr))] sm:gap-x-7">
        {["a", "b", "c", "d", "e", "f"].map((k) => (
          <div key={k}>
            <Skeleton className="aspect-[2/3] w-full rounded-[4px_8px_8px_4px]" />
            <Skeleton className="mt-3 h-4 w-3/4 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}
