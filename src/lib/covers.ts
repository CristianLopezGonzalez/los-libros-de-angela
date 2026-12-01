/**
 * Portadas decorativas (inicio y pantalla de entrar), WebP 480×720.
 * Están en Supabase, en el bucket público `decoracion/portadas`, aparte de las fotos que suben los usuarios.
 * Las imágenes originales no van al repositorio.
 */
export type CoverImage = { slug: string; title: string }

export const COVERS: CoverImage[] = [
  { slug: "una-corte-de-hielo-y-estrellas", title: "Una corte de hielo y estrellas" },
  { slug: "una-corte-de-llamas-plateadas", title: "Una corte de llamas plateadas" },
  { slug: "trono-de-cristal", title: "Trono de cristal" },
  { slug: "alas-de-sangre", title: "Alas de sangre" },
  { slug: "caraval", title: "Caraval" },
  { slug: "zodiac-academy-1-el-despertar", title: "Zodiac Academy 1: El despertar" },
  { slug: "una-corte-de-armonia-rota", title: "Una corte de armonía rota" },
  { slug: "alas-de-onix", title: "Alas de ónix" },
  { slug: "torre-del-alba", title: "Torre del alba" },
  { slug: "black-bird-academy-temor-a-la-luz", title: "Black Bird Academy: Temor a la luz" },
  { slug: "legendary", title: "Legendary" },
  { slug: "a-court-of-thorns-and-roses", title: "A Court of Thorns and Roses" },
  { slug: "corona-de-medianoche", title: "Corona de medianoche" },
  { slug: "alas-de-hierro", title: "Alas de hierro" },
  { slug: "zodiac-academy-2-despiadados", title: "Zodiac Academy 2: Despiadados" },
  { slug: "finale", title: "Finale" },
  { slug: "crescent-city-house-of-earth-and-blood", title: "Crescent City: House of Earth and Blood" },
  { slug: "black-bird-academy-amor-a-la-muerte", title: "Black Bird Academy: Amor a la muerte" },
]

const DECORACION = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/decoracion/portadas`

/** Ruta de la imagen: las portadas decorativas van por nombre; las subidas ya son una URL. */
export const coverSrc = (slug: string) => (/^(data:|https?:|\/)/.test(slug) ? slug : `${DECORACION}/${slug}.webp`)
