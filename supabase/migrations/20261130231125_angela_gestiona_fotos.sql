-- Storage necesita poder «ver» un archivo para borrarlo. Angela puede ver (y así borrar) las fotos de libros;
-- los demás las siguen viendo solo con su enlace público, sin poder listar el bucket.
create policy "Angela gestiona las fotos de libros" on storage.objects
  for select to authenticated using (bucket_id = 'book-photos' and (select public.is_angela()));

-- Cada uno puede ver (y así borrar) su propia foto de perfil.
create policy "Cada uno ve su foto" on storage.objects
  for select to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
