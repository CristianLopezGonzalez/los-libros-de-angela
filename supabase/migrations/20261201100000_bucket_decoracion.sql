-- Portadas decorativas (inicio y pantalla de entrar). Separadas de las fotos que suben los usuarios.
-- Públicas para leer (se ven también sin sesión, en la pantalla de entrar).
-- Sin políticas de escritura: desde la app nadie puede subir, cambiar ni borrar; solo el dueño del proyecto.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('decoracion', 'decoracion', true, 1048576, array['image/webp']);
