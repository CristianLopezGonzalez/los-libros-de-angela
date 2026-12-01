-- Solo entra quien está invitado (PRODUCT.md: «Registration: invite-only»).
-- Aunque el registro de Supabase esté abierto, la base de datos rechaza crear una cuenta
-- cuyo correo no tenga invitación. Así no depende de un ajuste del panel.

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  inv public.invitations;
begin
  select * into inv from public.invitations i where i.email = lower(new.email);
  if not found then
    raise exception 'not_invited' using errcode = 'P0001', hint = 'Este correo no tiene invitación.';
  end if;

  insert into public.profiles (id, email, name, role, is_angela)
  values (new.id, lower(new.email), inv.name, inv.role, inv.is_angela);

  update public.invitations set accepted_at = now() where email = inv.email;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from anon, authenticated, public;
