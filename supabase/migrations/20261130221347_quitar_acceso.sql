-- Administración › Usuarios › «Quitar acceso»: borra la cuenta de otra persona (solo admins).
-- En cascada se van su perfil y sus reservas (esos libros vuelven a estar disponibles) y su invitación.
-- Nunca deja la app sin administradores ni borra a Angela.

create function public.admin_remove_user(target uuid) returns void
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

revoke execute on function public.admin_remove_user(uuid) from anon, public;
grant execute on function public.admin_remove_user(uuid) to authenticated;
