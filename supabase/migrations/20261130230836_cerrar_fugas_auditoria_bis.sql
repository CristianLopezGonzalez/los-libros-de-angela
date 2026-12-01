-- Auditoría de seguridad (01-12-2026): fugas encontradas atacando la API directamente.

-- 1. La familia podía leer los correos de todos los perfiles. Ahora cada uno ve el suyo; los admins, todos.
drop policy "Los usuarios ven los perfiles" on public.profiles;
create policy "Cada uno ve su perfil; los admins, todos" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));

-- 2. Angela podía preguntar a book_is_available() libro por libro y saber cuáles están reservados
--    (rompe «la sorpresa es sagrada»). La app no la usa: reservar ya falla solo si está cogido.
drop function public.book_is_available(uuid);

-- 3. Defensa en profundidad: los enlaces de tienda solo pueden ser http/https (nunca «javascript:»).
alter table public.books add constraint books_links_http
  check (array_to_string(links, ' ') = '' or array_to_string(links, ' ') ~ '^(https?://\S+)( https?://\S+)*$');
alter table public.releases add constraint releases_link_http
  check (link is null or link ~ '^https?://\S+$');

-- 4. Las fotos solo pueden ser archivos de la app o de nuestro Storage.
alter table public.books add constraint books_photos_safe
  check (array_to_string(photos, ' ') = '' or array_to_string(photos, ' ') ~ '^((https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/|/)?[A-Za-z0-9._/-]+)( (https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/|/)?[A-Za-z0-9._/-]+)*$');
