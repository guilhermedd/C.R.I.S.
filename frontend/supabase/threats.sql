-- Ameaças (cadastradas por administradores) e escudo do mestre.
-- Precisa de admin.sql e campaigns.sql já executados.
-- Execute no SQL Editor do Supabase. Pode ser executado mais de uma vez.

begin;

-- ==================== ameaças ====================

create table if not exists public.threats (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(btrim(name)) between 1 and 100),
  vd integer not null default 0 check (vd >= 0),
  kind text not null default '', -- ex.: Relíquia, Sangue, Pessoa
  size text not null default '',
  health_max integer not null check (health_max >= 1),
  determination_max integer not null default 0 check (determination_max >= 0), -- 0 = não usa
  strength integer not null default 0 check (strength >= 0),
  agility integer not null default 0 check (agility >= 0),
  intellect integer not null default 0 check (intellect >= 0),
  presence integer not null default 0 check (presence >= 0),
  vigor integer not null default 0 check (vigor >= 0),
  defense integer not null default 10 check (defense >= 0),
  movement_meters integer not null default 9 check (movement_meters >= 0),
  senses text not null default '',
  secondary_elements text not null default '',
  resistances text not null default '',
  vulnerabilities text not null default '',
  immunities text not null default '',
  disturbing_presence text not null default '',
  skills jsonb not null default '[]' check (jsonb_typeof(skills) = 'array'),   -- [{name, test}]
  actions jsonb not null default '[]' check (jsonb_typeof(actions) = 'array'), -- [{type, name, test, damage, description}]
  powers jsonb not null default '[]' check (jsonb_typeof(powers) = 'array'),   -- [{name, description}]
  description text not null default '',
  image_path text, -- arquivo no bucket "threat-images"
  created_at timestamptz not null default now()
);

alter table public.threats enable row level security;
revoke all on public.threats from public, anon, authenticated;
grant select, insert, update, delete on public.threats to authenticated;

drop policy if exists "threats_read" on public.threats;
create policy "threats_read" on public.threats
  for select to authenticated using (true);

drop policy if exists "threats_insert_admin" on public.threats;
create policy "threats_insert_admin" on public.threats
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "threats_update_admin" on public.threats;
create policy "threats_update_admin" on public.threats
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "threats_delete_admin" on public.threats;
create policy "threats_delete_admin" on public.threats
  for delete to authenticated using ((select public.is_admin()));

-- ==================== ameaças em uma campanha ====================
-- Cada linha é uma criatura em jogo, com a própria vida. Só o mestre vê.

create table if not exists public.campaign_threats (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  -- Uma ameaça em jogo não pode ser apagada do catálogo
  threat_id uuid not null references public.threats (id) on delete restrict,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  health_current integer not null check (health_current >= 0),
  determination_current integer not null default 0 check (determination_current >= 0),
  created_at timestamptz not null default now()
);

create index if not exists campaign_threats_campaign_idx on public.campaign_threats (campaign_id);
create index if not exists campaign_threats_threat_idx on public.campaign_threats (threat_id);

alter table public.campaign_threats enable row level security;
revoke all on public.campaign_threats from public, anon, authenticated;
grant select, delete on public.campaign_threats to authenticated;
grant insert (campaign_id, threat_id, name, health_current, determination_current),
      update (health_current, determination_current)
  on public.campaign_threats to authenticated;

drop policy if exists "campaign_threats_master" on public.campaign_threats;
create policy "campaign_threats_master" on public.campaign_threats
  for all to authenticated
  using (public.is_campaign_master(campaign_id))
  with check (public.is_campaign_master(campaign_id));

-- ==================== fichas dos jogadores ====================
-- O mestre lê a ficha completa dos agentes que estão nas campanhas dele,
-- mas só altera vida e determinação, pela função abaixo.

create or replace function public.is_master_of_character(target uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.campaign_members as m
    join public.campaigns as c on c.id = m.campaign_id
    where m.character_id = target and c.master_id = (select auth.uid())
  );
$$;

drop policy if exists "characters_select_master" on public.characters;
create policy "characters_select_master" on public.characters
  for select to authenticated using (public.is_master_of_character(id));

do $$
declare
  child text;
begin
  foreach child in array array[
    'character_attacks', 'character_abilities', 'character_rituals', 'character_items'
  ] loop
    execute format('drop policy if exists %I on public.%I', child || '_select_master', child);
    execute format(
      'create policy %I on public.%I for select to authenticated using (public.is_master_of_character(character_id))',
      child || '_select_master', child
    );
  end loop;
end;
$$;

-- Valor nulo mantém o que está na ficha
create or replace function public.set_character_vitals(
  target uuid,
  new_health integer default null,
  new_determination integer default null
)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_master_of_character(target) then
    raise exception 'Este agente não está em uma campanha sua.';
  end if;

  update public.characters
  set health_current = case
        when new_health is null then health_current
        else least(greatest(new_health, 0), health_max)
      end,
      determination_current = case
        when new_determination is null then determination_current
        else least(greatest(new_determination, 0), determination_max)
      end
  where id = target;
end;
$$;

revoke all on function
  public.is_master_of_character(uuid),
  public.set_character_vitals(uuid, integer, integer)
from public, anon, authenticated;

grant execute on function
  public.is_master_of_character(uuid),
  public.set_character_vitals(uuid, integer, integer)
to authenticated;

-- ==================== imagens ====================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'threat-images', 'threat-images', true, 5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "threat_images_select" on storage.objects;
create policy "threat_images_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'threat-images' and (select public.is_admin()));

drop policy if exists "threat_images_insert" on storage.objects;
create policy "threat_images_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'threat-images' and (select public.is_admin()));

drop policy if exists "threat_images_delete" on storage.objects;
create policy "threat_images_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'threat-images' and (select public.is_admin()));

-- ==================== tempo real ====================
-- Avisa a ficha quando o mestre muda a vida, e o escudo quando o jogador muda.
-- Cada pessoa só recebe avisos das fichas que já pode ler.

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'characters'
  ) then
    alter publication supabase_realtime add table public.characters;
  end if;
end;
$$;

commit;

-- Faz a API reconhecer as tabelas novas
notify pgrst, 'reload schema';
