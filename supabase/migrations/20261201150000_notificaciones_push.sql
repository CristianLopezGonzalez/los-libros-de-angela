-- Notificaciones push: un resumen al mes (día 1, 9:00 en España).
-- La función que lo envía está en supabase/functions/resumen-mensual.

-- Dispositivos con los avisos activados (uno por navegador/app instalada).
create table public.push_subscriptions (
  endpoint text primary key check (endpoint ~ '^https://'),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

alter table public.push_subscriptions enable row level security;
-- Cada uno ve, añade y quita solo sus dispositivos.
create policy "Cada uno ve sus dispositivos" on public.push_subscriptions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Cada uno añade sus dispositivos" on public.push_subscriptions
  for insert to authenticated with check (user_id = (select auth.uid()) and (select public.is_member()));
create policy "Cada uno quita sus dispositivos" on public.push_subscriptions
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.push_subscriptions from anon;
grant select, insert, delete on public.push_subscriptions to authenticated;

-- Tarea programada: el día 1 de cada mes a las 8:00 UTC llama a la función del resumen.
-- La clave que la autoriza vive en Vault («cron_secret»), nunca en el repositorio.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

select cron.schedule(
  'resumen-mensual',
  '0 8 1 * *',
  $$
  select net.http_post(
    url := 'https://vjkjkwcwffamcemxfbyx.supabase.co/functions/v1/resumen-mensual',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')
    ),
    body := '{"accion": "mensual"}'::jsonb
  );
  $$
);
