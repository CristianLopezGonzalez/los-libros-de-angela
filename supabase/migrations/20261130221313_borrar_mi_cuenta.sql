-- «Eliminar mi cuenta» (Configuración › Cuenta): borra el usuario que ha entrado.
-- En cascada se borran su perfil y sus reservas, así esos libros vuelven a estar disponibles.
-- Angela no puede borrarse desde aquí (se perderían todos los libros publicados sin querer).

create function public.delete_own_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if public.is_angela() then
    raise exception 'angela_cannot_delete' using errcode = 'P0001', hint = 'La cuenta de Angela no se puede borrar desde la app.';
  end if;
  delete from public.invitations i using public.profiles p where p.id = auth.uid() and i.email = p.email;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_own_account() from anon, public;
grant execute on function public.delete_own_account() to authenticated;
