-- Este proyecto no da permisos automáticos sobre las tablas nuevas.
-- Se los damos solo a quien tiene sesión (authenticated); qué filas puede tocar cada uno
-- lo deciden las políticas RLS. Los anónimos (anon) siguen sin acceso a nada.

grant select on public.profiles, public.collections, public.books, public.reservations, public.releases, public.special_dates to authenticated;
grant update, delete on public.profiles to authenticated;
grant insert, update, delete on public.collections, public.books, public.releases, public.special_dates to authenticated;
grant insert, delete on public.reservations to authenticated;
grant select, insert, update, delete on public.invitations to authenticated;
grant select, insert, update, delete on public.readings, public.reading_notes, public.reading_goals to authenticated;

revoke all on public.profiles, public.invitations, public.collections, public.books, public.reservations,
  public.readings, public.reading_notes, public.reading_goals, public.releases, public.special_dates from anon;
