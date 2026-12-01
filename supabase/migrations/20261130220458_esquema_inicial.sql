-- Esquema inicial de «Los libros de Angela».
--
-- Reglas que la base de datos hace cumplir por sí misma (no solo la app):
--   1. La sorpresa es sagrada: Angela nunca puede leer las reservas de los demás.
--   2. Un regalo, una reserva: un libro solo admite una reserva (índice único).
--   3. La Estantería (lecturas, notas, retos) es solo de Angela.
--   4. Solo entra quien está invitado: todo exige sesión; los anónimos no ven nada.

-- ───────────────────────── Perfiles ─────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null default '',
  photo_url text,
  role text not null default 'familia' check (role in ('admin', 'familia')),
  -- Solo una persona es Angela (índice único parcial más abajo).
  is_angela boolean not null default false,
  notification_prefs jsonb not null default '{"newBooks": true, "reminders": true, "releases": true, "readingGoal": true}'::jsonb,
  created_at timestamptz not null default now()
);
create unique index profiles_one_angela on public.profiles (is_angela) where is_angela;

-- Invitaciones: las crea un admin; al aceptar, el perfil toma de aquí nombre, rol y si es Angela.
create table public.invitations (
  email text primary key check (email = lower(email)),
  name text not null,
  role text not null default 'familia' check (role in ('admin', 'familia')),
  is_angela boolean not null default false,
  invited_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  accepted_at timestamptz
);

-- Funciones de ayuda para las políticas. `security definer` para que puedan leer profiles sin chocar con su propia RLS.
create function public.is_angela() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_angela from public.profiles p where p.id = auth.uid()), false)
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.role = 'admin' from public.profiles p where p.id = auth.uid()), false)
$$;

-- Al crearse un usuario (al aceptar la invitación), se crea su perfil con los datos de la invitación.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  inv public.invitations;
begin
  select * into inv from public.invitations i where i.email = lower(new.email);
  insert into public.profiles (id, email, name, role, is_angela)
  values (
    new.id,
    lower(new.email),
    coalesce(inv.name, new.raw_user_meta_data ->> 'name', ''),
    coalesce(inv.role, 'familia'),
    coalesce(inv.is_angela, false)
  );
  update public.invitations set accepted_at = now() where email = lower(new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Nadie se cambia a sí mismo el rol ni se hace pasar por Angela: solo un admin toca esos campos.
create function public.protect_profile_fields() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (new.role is distinct from old.role or new.is_angela is distinct from old.is_angela or new.email is distinct from old.email)
     and not public.is_admin() then
    raise exception 'Solo un administrador puede cambiar el rol o el correo.' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

alter table public.profiles enable row level security;
alter table public.invitations enable row level security;

create policy "Los usuarios ven los perfiles" on public.profiles
  for select to authenticated using (true);
create policy "Cada uno edita su perfil; los admins, todos" on public.profiles
  for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
create policy "Los admins quitan accesos" on public.profiles
  for delete to authenticated using (public.is_admin() and id <> auth.uid());

create policy "Los admins gestionan invitaciones" on public.invitations
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ───────────────────────── Colecciones ─────────────────────────

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  icon text not null default 'book',
  position integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.collections enable row level security;
create policy "Los usuarios ven las colecciones" on public.collections
  for select to authenticated using (true);
create policy "Los admins gestionan las colecciones" on public.collections
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Las cinco secciones confirmadas por el usuario (PRODUCT.md).
insert into public.collections (slug, label, icon, position) values
  ('tapa-dura', 'Tapa dura español', 'book', 1),
  ('tapa-blanda', 'Tapa blanda español', 'book-open', 2),
  ('bolsillo', 'Libros de bolsillo', 'book-marked', 3),
  ('ediciones-especiales', 'Ediciones especiales', 'sparkles', 4),
  ('ediciones-especiales-ingles', 'Ediciones especiales inglés', 'languages', 5);

-- ───────────────────────── Libros (deseos y estantería) ─────────────────────────

create table public.books (
  id uuid primary key default gen_random_uuid(),
  -- Null en los que vienen del calendario o se añadieron directamente a la estantería.
  collection_id uuid references public.collections (id) on delete set null,
  title text not null check (length(trim(title)) > 0),
  author text not null default '',
  photos text[] not null default '{}' check (cardinality(photos) <= 3),
  links text[] not null default '{}',
  note text,
  priority boolean not null default false,
  -- Cuándo marcó Angela «Ya lo tengo»: si tiene valor, está en la Estantería y no se puede reservar.
  owned_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index books_collection_idx on public.books (collection_id);

alter table public.books enable row level security;
create policy "Los usuarios ven los libros" on public.books
  for select to authenticated using (true);
create policy "Angela publica libros" on public.books
  for insert to authenticated with check (public.is_angela());
create policy "Angela edita sus libros" on public.books
  for update to authenticated using (public.is_angela()) with check (public.is_angela());
create policy "Angela borra sus libros" on public.books
  for delete to authenticated using (public.is_angela());

-- ───────────────────────── Reservas ─────────────────────────

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  -- Único: un libro, una reserva. Si Angela intenta reservar uno ya reservado, falla sin decirle por quién.
  book_id uuid not null unique references public.books (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  reserved_at timestamptz not null default now()
);
create index reservations_user_idx on public.reservations (user_id);

alter table public.reservations enable row level security;
-- La familia ve todas (para marcar «Reservado»); Angela solo las suyas.
create policy "Ver reservas sin estropear la sorpresa" on public.reservations
  for select to authenticated using (user_id = auth.uid() or not public.is_angela());
create policy "Cada uno reserva a su nombre" on public.reservations
  for insert to authenticated with check (
    user_id = auth.uid()
    and not exists (select 1 from public.books b where b.id = book_id and b.owned_at is not null)
  );
create policy "Cada uno cancela las suyas" on public.reservations
  for delete to authenticated using (user_id = auth.uid());

-- Angela no puede borrar un libro que otra persona ha reservado (decidido el 30-11-2026).
-- Lo comprueba la base de datos porque Angela no puede leer esas reservas.
create function public.prevent_deleting_reserved_book() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.reservations r where r.book_id = old.id and r.user_id <> auth.uid()) then
    raise exception 'book_reserved' using errcode = 'P0001', hint = 'No se puede borrar porque alguien ya lo ha reservado.';
  end if;
  return old;
end;
$$;

create trigger books_prevent_delete_reserved
  before delete on public.books
  for each row execute function public.prevent_deleting_reserved_book();

-- Para «Reservar»: dice si un libro está libre sin revelar nada más (Angela lo usa sin ver las reservas).
create function public.book_is_available(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.reservations r where r.book_id = target)
     and exists (select 1 from public.books b where b.id = target and b.owned_at is null)
$$;

-- ───────────────────────── Estantería (solo Angela) ─────────────────────────

create table public.readings (
  book_id uuid primary key references public.books (id) on delete cascade,
  status text not null default 'pendiente' check (status in ('pendiente', 'leyendo', 'leido', 'abandonado')),
  pages integer check (pages is null or pages > 0),
  current_page integer not null default 0 check (current_page >= 0),
  started_at timestamptz,
  finished_at timestamptz,
  rating smallint check (rating between 1 and 5),
  review text,
  -- Orden elegido en «Leyendo ahora» (menor = más arriba).
  position integer,
  updated_at timestamptz not null default now()
);

create table public.reading_notes (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete cascade,
  kind text not null check (kind in ('cita', 'nota')),
  text text not null check (length(trim(text)) > 0),
  page integer check (page is null or page > 0),
  created_at timestamptz not null default now()
);
create index reading_notes_book_idx on public.reading_notes (book_id, created_at desc);

create table public.reading_goals (
  year integer primary key check (year between 2000 and 2100),
  books integer not null check (books between 1 and 1000)
);

alter table public.readings enable row level security;
alter table public.reading_notes enable row level security;
alter table public.reading_goals enable row level security;
create policy "Solo Angela: lecturas" on public.readings
  for all to authenticated using (public.is_angela()) with check (public.is_angela());
create policy "Solo Angela: notas y citas" on public.reading_notes
  for all to authenticated using (public.is_angela()) with check (public.is_angela());
create policy "Solo Angela: retos" on public.reading_goals
  for all to authenticated using (public.is_angela()) with check (public.is_angela());

-- ───────────────────────── Calendario y fechas especiales ─────────────────────────

create table public.releases (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  author text not null default '',
  photo text,
  release_date date not null,
  link text,
  created_at timestamptz not null default now()
);

create table public.special_dates (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  -- Día y mes, sin año: «12-25».
  month_day text not null check (month_day ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'),
  created_at timestamptz not null default now()
);

alter table public.releases enable row level security;
alter table public.special_dates enable row level security;
create policy "Los usuarios ven el calendario" on public.releases
  for select to authenticated using (true);
create policy "Angela gestiona el calendario" on public.releases
  for all to authenticated using (public.is_angela()) with check (public.is_angela());
create policy "Los usuarios ven las fechas especiales" on public.special_dates
  for select to authenticated using (true);
create policy "Los admins gestionan las fechas especiales" on public.special_dates
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.special_dates (label, month_day) values ('Navidad', '12-25');

-- ───────────────────────── Marcas de tiempo ─────────────────────────

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger books_touch before update on public.books for each row execute function public.touch_updated_at();
create trigger readings_touch before update on public.readings for each row execute function public.touch_updated_at();

-- ───────────────────────── Fotos (Storage) ─────────────────────────

-- Portadas y fotos de libros y del calendario: se ven con el enlace; solo Angela sube y borra.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('book-photos', 'book-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Angela sube fotos de libros" on storage.objects
  for insert to authenticated with check (bucket_id = 'book-photos' and public.is_angela());
create policy "Angela cambia fotos de libros" on storage.objects
  for update to authenticated using (bucket_id = 'book-photos' and public.is_angela());
create policy "Angela borra fotos de libros" on storage.objects
  for delete to authenticated using (bucket_id = 'book-photos' and public.is_angela());

-- Fotos de perfil: cada uno en su carpeta (avatars/<id>/...).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Cada uno sube su foto" on storage.objects
  for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Cada uno cambia su foto" on storage.objects
  for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Cada uno borra su foto" on storage.objects
  for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Las funciones de ayuda solo las usan usuarios con sesión.
revoke execute on function public.is_angela(), public.is_admin(), public.book_is_available(uuid) from anon, public;
grant execute on function public.is_angela(), public.is_admin(), public.book_is_available(uuid) to authenticated;
