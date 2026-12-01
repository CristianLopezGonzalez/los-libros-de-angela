import { Heart } from "lucide-react"
import { Link } from "react-router-dom"

import { BookCover } from "@/components/common/book-cover"
import type { Book } from "@/lib/data"
import type { BookStatus } from "@/lib/reservations"
import { cn } from "@/lib/utils"

type BookCardProps = { book: Book; status: BookStatus; to: string }

const BADGE: Partial<Record<BookStatus, { label: string; className: string }>> = {
  taken: { label: "Reservado", className: "bg-black/70 text-white" },
  mine: { label: "Lo has reservado", className: "bg-primary text-primary-foreground" },
}

/** Un libro de la cuadrícula: portada, título y autor. Lleva a la página del libro. */
export function BookCard({ book, status, to }: BookCardProps) {
  const badge = BADGE[status]
  return (
    <li>
      <Link to={to} state={{ fromGrid: true }} className="group block w-full rounded-[10px] text-left outline-offset-4">
        <span className="relative block">
          {book.photos[0] ? (
            <BookCover
              cover={{ slug: book.photos[0], title: book.title }}
              width="100%"
              decorative
              className={cn(
                "shadow-[0_10px_24px_rgb(0_0_0/0.14),0_2px_5px_rgb(0_0_0/0.1)] transition-[transform,box-shadow,opacity] duration-200 ease-(--ease-out) group-hover:-translate-y-1 group-hover:shadow-[0_18px_36px_rgb(0_0_0/0.2),0_3px_8px_rgb(0_0_0/0.12)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",
                status === "taken" && "opacity-60",
              )}
            />
          ) : (
            <span className="grid aspect-[2/3] place-items-center rounded-[4px_8px_8px_4px] bg-foreground/[0.06] p-4 text-center text-[14px] font-semibold">
              {book.title}
            </span>
          )}
          {book.priority && (
            <span
              title="Le hace mucha ilusión"
              className="absolute top-2.5 right-2.5 grid size-8 place-items-center rounded-full bg-rose-600 text-white shadow-[0_2px_8px_rgb(0_0_0/0.25)]"
            >
              <Heart className="size-4 fill-current" aria-hidden="true" />
              <span className="sr-only">Le hace mucha ilusión</span>
            </span>
          )}
          {badge && (
            <span className={cn("absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 text-[12px] font-medium backdrop-blur-sm", badge.className)}>
              {badge.label}
            </span>
          )}
        </span>
        <span className="mt-3 line-clamp-2 text-[15px] leading-snug font-semibold tracking-[-0.01em] text-balance">{book.title}</span>
        <span className="mt-0.5 line-clamp-1 text-[13px] text-muted-foreground">{book.author}</span>
      </Link>
    </li>
  )
}
