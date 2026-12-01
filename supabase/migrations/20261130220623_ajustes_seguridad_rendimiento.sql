-- Ajustes tras el revisor de Supabase (db advisors) sobre el esquema inicial.

-- 1. Las funciones de los disparadores no deben poder llamarse desde la API.
revoke execute on function public.handle_new_user() from anon, authenticated, public;
revoke execute on function public.prevent_deleting_reserved_book() from anon, authenticated, public;
revoke execute on function public.protect_profile_fields() from anon, authenticated, public;
revoke execute on function public.touch_updated_at() from anon, authenticated, public;

-- 2. auth.uid() y las funciones de ayuda, envueltas en (select …): se evalúan una vez por consulta, no por fila.
drop policy "Cada uno edita su perfil; los admins, todos" on public.profiles;
create policy "Cada uno edita su perfil; los admins, todos" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

drop policy "Los admins quitan accesos" on public.profiles;
create policy "Los admins quitan accesos" on public.profiles
  for delete to authenticated using ((select public.is_admin()) and id <> (select auth.uid()));

drop policy "Ver reservas sin estropear la sorpresa" on public.reservations;
create policy "Ver reservas sin estropear la sorpresa" on public.reservations
  for select to authenticated using (user_id = (select auth.uid()) or not (select public.is_angela()));

drop policy "Cada uno reserva a su nombre" on public.reservations;
create policy "Cada uno reserva a su nombre" on public.reservations
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and not exists (select 1 from public.books b where b.id = book_id and b.owned_at is not null)
  );

drop policy "Cada uno cancela las suyas" on public.reservations;
create policy "Cada uno cancela las suyas" on public.reservations
  for delete to authenticated using (user_id = (select auth.uid()));

-- 3. Políticas «para todo» que se solapaban con las de lectura: se separan por acción.
drop policy "Los admins gestionan las colecciones" on public.collections;
create policy "Los admins crean colecciones" on public.collections for insert to authenticated with check ((select public.is_admin()));
create policy "Los admins editan colecciones" on public.collections for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Los admins borran colecciones" on public.collections for delete to authenticated using ((select public.is_admin()));

drop policy "Angela gestiona el calendario" on public.releases;
create policy "Angela añade salidas" on public.releases for insert to authenticated with check ((select public.is_angela()));
create policy "Angela edita salidas" on public.releases for update to authenticated using ((select public.is_angela())) with check ((select public.is_angela()));
create policy "Angela borra salidas" on public.releases for delete to authenticated using ((select public.is_angela()));

drop policy "Los admins gestionan las fechas especiales" on public.special_dates;
create policy "Los admins crean fechas" on public.special_dates for insert to authenticated with check ((select public.is_admin()));
create policy "Los admins editan fechas" on public.special_dates for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Los admins borran fechas" on public.special_dates for delete to authenticated using ((select public.is_admin()));

-- 4. Mismo envoltorio en el resto de políticas que llaman a las funciones de ayuda.
drop policy "Angela publica libros" on public.books;
create policy "Angela publica libros" on public.books for insert to authenticated with check ((select public.is_angela()));
drop policy "Angela edita sus libros" on public.books;
create policy "Angela edita sus libros" on public.books for update to authenticated using ((select public.is_angela())) with check ((select public.is_angela()));
drop policy "Angela borra sus libros" on public.books;
create policy "Angela borra sus libros" on public.books for delete to authenticated using ((select public.is_angela()));

drop policy "Los admins gestionan invitaciones" on public.invitations;
create policy "Los admins gestionan invitaciones" on public.invitations
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy "Solo Angela: lecturas" on public.readings;
create policy "Solo Angela: lecturas" on public.readings for all to authenticated using ((select public.is_angela())) with check ((select public.is_angela()));
drop policy "Solo Angela: notas y citas" on public.reading_notes;
create policy "Solo Angela: notas y citas" on public.reading_notes for all to authenticated using ((select public.is_angela())) with check ((select public.is_angela()));
drop policy "Solo Angela: retos" on public.reading_goals;
create policy "Solo Angela: retos" on public.reading_goals for all to authenticated using ((select public.is_angela())) with check ((select public.is_angela()));
