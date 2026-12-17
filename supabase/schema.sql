-- Schema per il Gestionale RUP
-- Eseguire questo file una sola volta nell'SQL Editor di Supabase.

-- Procedimenti: ogni riga contiene il procedimento completo in formato JSON
create table if not exists public.procedimenti (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Documenti caricati per ogni fase del procedimento
create table if not exists public.documenti (
  id uuid primary key default gen_random_uuid(),
  procedimento_id text not null references public.procedimenti(id) on delete cascade,
  step_key text not null,
  nome text not null,
  path text not null,
  dimensione bigint not null default 0,
  caricato_da text,
  created_at timestamptz not null default now()
);

create index if not exists documenti_procedimento_id_idx on public.documenti (procedimento_id);

-- Accesso consentito solo agli utenti autenticati
alter table public.procedimenti enable row level security;
alter table public.documenti enable row level security;

drop policy if exists "Utenti autenticati - procedimenti" on public.procedimenti;
create policy "Utenti autenticati - procedimenti"
  on public.procedimenti for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Utenti autenticati - documenti" on public.documenti;
create policy "Utenti autenticati - documenti"
  on public.documenti for all
  to authenticated
  using (true)
  with check (true);

-- Bucket privato per i file dei documenti
insert into storage.buckets (id, name, public)
values ('documenti', 'documenti', false)
on conflict (id) do nothing;

drop policy if exists "Documenti - lettura autenticati" on storage.objects;
create policy "Documenti - lettura autenticati"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'documenti');

drop policy if exists "Documenti - caricamento autenticati" on storage.objects;
create policy "Documenti - caricamento autenticati"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'documenti');

drop policy if exists "Documenti - modifica autenticati" on storage.objects;
create policy "Documenti - modifica autenticati"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'documenti')
  with check (bucket_id = 'documenti');

drop policy if exists "Documenti - eliminazione autenticati" on storage.objects;
create policy "Documenti - eliminazione autenticati"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'documenti');

-- Aggiornamenti in tempo reale per i procedimenti
do $$
begin
  alter publication supabase_realtime add table public.procedimenti;
exception
  when duplicate_object then null;
end $$;
