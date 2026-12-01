-- Arreglos de la auditoría de seguridad (skill security-audit de Cloudflare, 01-12-2026).
-- Informe: fuera del repo, en ~/security-audit-skill/los-libros-de-angela/run-1/REPORT.md

-- ───────── 1. Invitaciones: código secreto en el enlace y rol solo al confirmar el correo ─────────
-- Antes bastaba con saber el correo invitado para registrarse antes que la persona invitada
-- (y quedarse con su rol: familia, admin o Angela). Ahora:
--   · el enlace de invitación lleva un código que solo conoce quien lo recibe;
--   · la cuenta (perfil con su rol) se crea cuando se confirma el correo, no al registrarse;
--   · cada invitación se usa una sola vez.

alter table public.invitations
  add column token text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');

-- Solo correos ASCII: evita equivalencias raras de mayúsculas/minúsculas en Unicode.
alter table public.invitations add constraint invitations_email_ascii check (email ~ '^[!-~]+$');

-- Crea el perfil a partir de la invitación pendiente de ese correo y la marca como usada.
create function public.claim_invitation(uid uuid, mail text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  inv public.invitations;
begin
  select * into inv from public.invitations i
   where i.email = lower(mail) and i.accepted_at is null
   for update;
  if not found then
    raise exception 'not_invited' using errcode = 'P0001';
  end if;
  insert into public.profiles (id, email, name, role, is_angela)
  values (uid, lower(mail), inv.name, inv.role, inv.is_angela)
  on conflict (id) do nothing;
  update public.invitations set accepted_at = now() where email = inv.email;
end;
$$;
revoke execute on function public.claim_invitation(uuid, text) from anon, authenticated, public;

-- Al registrarse: solo con invitación pendiente y su código. El perfil se crea al confirmar el correo
-- (o ya mismo, si la cuenta llega confirmada).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.invitations i
   where i.email = lower(new.email)
     and i.accepted_at is null
     and i.token = coalesce(new.raw_user_meta_data ->> 'invite_token', '');
  if not found then
    raise exception 'not_invited' using errcode = 'P0001';
  end if;
  if new.email_confirmed_at is not null then
    perform public.claim_invitation(new.id, new.email);
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from anon, authenticated, public;

-- Al confirmar el correo: ahora sí se crea el perfil con el rol de la invitación.
create function public.handle_user_confirmed() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.email_confirmed_at is null and new.email_confirmed_at is not null
     and not exists (select 1 from public.profiles p where p.id = new.id) then
    perform public.claim_invitation(new.id, new.email);
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_user_confirmed() from anon, authenticated, public;

create trigger on_auth_user_confirmed
  after update of email_confirmed_at on auth.users
  for each row execute function public.handle_user_confirmed();

-- ───────── 2. Solo quien tiene perfil ve los datos (quitar el acceso es inmediato) ─────────
-- Antes, tras quitar a alguien, su sesión seguía leyendo como familia hasta caducar (1 hora).

create function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid())
$$;
revoke execute on function public.is_member() from anon, public;
grant execute on function public.is_member() to authenticated;

drop policy "Los usuarios ven las colecciones" on public.collections;
create policy "Los usuarios ven las colecciones" on public.collections
  for select to authenticated using ((select public.is_member()));

drop policy "Los usuarios ven los libros" on public.books;
create policy "Los usuarios ven los libros" on public.books
  for select to authenticated using ((select public.is_member()));

drop policy "Los usuarios ven el calendario" on public.releases;
create policy "Los usuarios ven el calendario" on public.releases
  for select to authenticated using ((select public.is_member()));

drop policy "Los usuarios ven las fechas especiales" on public.special_dates;
create policy "Los usuarios ven las fechas especiales" on public.special_dates
  for select to authenticated using ((select public.is_member()));

drop policy "Ver reservas sin estropear la sorpresa" on public.reservations;
create policy "Ver reservas sin estropear la sorpresa" on public.reservations
  for select to authenticated using (
    user_id = (select auth.uid()) or ((select public.is_member()) and not (select public.is_angela()))
  );

-- ───────── 3. Quitar a alguien, solo con la función segura ─────────
-- El borrado directo de perfiles se saltaba sus protecciones (Angela, último admin, invitación).
drop policy "Los admins quitan accesos" on public.profiles;
revoke delete on public.profiles from authenticated;

-- ───────── 4. Siempre queda al menos un administrador ─────────
create or replace function public.admin_remove_user(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  p public.profiles;
begin
  if not public.is_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  if target = auth.uid() then
    raise exception 'cannot_remove_self' using errcode = 'P0001';
  end if;
  -- Bloquea a los admins para que dos bajas a la vez no dejen la app sin ninguno.
  perform 1 from public.profiles where role = 'admin' for update;
  select * into p from public.profiles where id = target;
  if not found then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if p.is_angela then
    raise exception 'cannot_remove_angela' using errcode = 'P0001';
  end if;
  if p.role = 'admin' and (select count(*) from public.profiles where role = 'admin') <= 1 then
    raise exception 'last_admin' using errcode = 'P0001';
  end if;
  delete from public.invitations where email = p.email;
  delete from auth.users where id = target;
end;
$$;

create or replace function public.delete_own_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if public.is_angela() then
    raise exception 'angela_cannot_delete' using errcode = 'P0001', hint = 'La cuenta de Angela no se puede borrar desde la app.';
  end if;
  perform 1 from public.profiles where role = 'admin' for update;
  if public.is_admin() and (select count(*) from public.profiles where role = 'admin') <= 1 then
    raise exception 'last_admin' using errcode = 'P0001';
  end if;
  delete from public.invitations i using public.profiles p where p.id = auth.uid() and i.email = p.email;
  delete from auth.users where id = auth.uid();
end;
$$;

create or replace function public.protect_profile_fields() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (new.role is distinct from old.role or new.is_angela is distinct from old.is_angela or new.email is distinct from old.email)
     and not public.is_admin() then
    raise exception 'Solo un administrador puede cambiar el rol o el correo.' using errcode = '42501';
  end if;
  if old.role = 'admin' and new.role is distinct from 'admin' then
    perform 1 from public.profiles where role = 'admin' for update;
    if (select count(*) from public.profiles where role = 'admin') <= 1 then
      raise exception 'last_admin' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

-- ───────── 5. Fotos: solo archivos de la app o de nuestro Storage ─────────
alter table public.releases add constraint releases_photo_safe
  check (photo is null or photo ~ '^(https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/|/)?[A-Za-z0-9._/-]+$');
alter table public.profiles add constraint profiles_photo_safe
  check (photo_url is null or photo_url ~ '^(https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/|/)?[A-Za-z0-9._/-]+$');

-- ───────── 6. Reservas: el cliente solo elige el libro ─────────
-- La fecha y el id los pone la base de datos (antes se podían falsear).
revoke insert on public.reservations from authenticated;
grant insert (book_id) on public.reservations to authenticated;
