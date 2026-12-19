-- Campanhas: um mestre, vários jogadores, convite por link e lançamentos de dados.
-- Execute no SQL Editor do Supabase. Pode ser executado mais de uma vez.

begin;

-- ==================== tabelas ====================

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  master_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  description text not null default '' check (char_length(description) <= 5000),
  image_path text, -- arquivo no bucket "campaign-images"
  created_at timestamptz not null default now()
);

-- O código fica em tabela separada porque só o mestre pode vê-lo
create table if not exists public.campaign_invites (
  campaign_id uuid primary key references public.campaigns (id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);

-- Um agente participa de uma campanha por vez: assim a ficha sabe para onde
-- mandar os lançamentos
create table if not exists public.campaign_members (
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  character_id uuid unique references public.characters (id) on delete set null,
  joined_at timestamptz not null default now(),
  primary key (campaign_id, user_id)
);

create index if not exists campaign_members_user_idx on public.campaign_members (user_id);

create table if not exists public.campaign_rolls (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  is_master boolean not null default false,
  author_name text not null default '',
  roll jsonb not null check (jsonb_typeof(roll) = 'object' and length(roll::text) <= 20000),
  created_at timestamptz not null default now()
);

create index if not exists campaign_rolls_recent_idx
  on public.campaign_rolls (campaign_id, created_at desc);

-- ==================== quem é quem ====================
-- "security definer" evita que as políticas das tabelas chamem umas às outras em círculo

create or replace function public.is_campaign_master(target uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.campaigns
    where id = target and master_id = (select auth.uid())
  );
$$;

create or replace function public.is_campaign_player(target uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.campaign_members
    where campaign_id = target and user_id = (select auth.uid())
  );
$$;

-- ==================== convite ====================

-- Gera um código novo; o link anterior deixa de funcionar
create or replace function public.create_campaign_invite(target uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  new_code text := replace(gen_random_uuid()::text, '-', '');
begin
  if not public.is_campaign_master(target) then
    raise exception 'Só o mestre pode gerar o convite.';
  end if;

  insert into public.campaign_invites (campaign_id, code)
  values (target, new_code)
  on conflict (campaign_id) do update set code = excluded.code, created_at = now();

  return new_code;
end;
$$;

-- O que o convidado vê antes de entrar
create or replace function public.get_campaign_invite(invite_code text)
returns table (
  campaign_id uuid,
  name text,
  description text,
  image_path text,
  master_name text,
  already_in boolean
)
language sql stable security definer set search_path = ''
as $$
  select c.id, c.name, c.description, c.image_path, coalesce(p.username, 'Mestre'),
         public.is_campaign_master(c.id) or public.is_campaign_player(c.id)
  from public.campaign_invites as i
  join public.campaigns as c on c.id = i.campaign_id
  left join public.profiles as p on p.id = c.master_id
  where i.code = invite_code;
$$;

create or replace function public.join_campaign(invite_code text, chosen_character uuid default null)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  target uuid;
begin
  if auth.uid() is null then
    raise exception 'Entre na sua conta para participar.';
  end if;

  select campaign_id into target from public.campaign_invites where code = invite_code;
  if target is null then
    raise exception 'Este convite não é mais válido.';
  end if;

  if public.is_campaign_master(target) then
    raise exception 'Você é o mestre desta campanha.';
  end if;

  if chosen_character is not null and not exists (
    select 1 from public.characters where id = chosen_character and user_id = auth.uid()
  ) then
    raise exception 'Agente não encontrado.';
  end if;

  insert into public.campaign_members (campaign_id, user_id, character_id)
  values (target, auth.uid(), chosen_character)
  on conflict (campaign_id, user_id) do nothing;

  return target;
end;
$$;

-- Participantes com nome de usuário e o básico do agente. O resto da ficha continua privado.
create or replace function public.get_campaign_people(target uuid)
returns table (
  user_id uuid,
  username text,
  is_master boolean,
  character_id uuid,
  character_name text,
  avatar_url text,
  class_name text,
  nex integer
)
language sql stable security definer set search_path = ''
as $$
  select people.user_id, coalesce(p.username, 'Jogador'), people.is_master,
         ch.id, ch.name, ch.avatar_url, k.name, ch.nex
  from (
    select c.master_id as user_id, true as is_master, null::uuid as character_id, c.created_at as since
    from public.campaigns as c where c.id = target
    union all
    select m.user_id, false, m.character_id, m.joined_at
    from public.campaign_members as m where m.campaign_id = target
  ) as people
  left join public.profiles as p on p.id = people.user_id
  left join public.characters as ch on ch.id = people.character_id
  left join public.classes as k on k.id = ch.class_id
  where public.is_campaign_master(target) or public.is_campaign_player(target)
  order by people.is_master desc, people.since;
$$;

-- ==================== lançamentos ====================

-- Autor, nome e "é do mestre" vêm do banco, para ninguém se passar por outra pessoa
create or replace function public.fill_campaign_roll()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.user_id := auth.uid();
  new.created_at := now();
  new.is_master := public.is_campaign_master(new.campaign_id);
  new.author_name := coalesce(
    (
      select ch.name
      from public.campaign_members as m
      join public.characters as ch on ch.id = m.character_id
      where m.campaign_id = new.campaign_id and m.user_id = auth.uid()
    ),
    (select username from public.profiles where id = auth.uid()),
    'Jogador'
  );
  return new;
end;
$$;

drop trigger if exists fill_campaign_roll on public.campaign_rolls;
create trigger fill_campaign_roll
  before insert on public.campaign_rolls
  for each row execute function public.fill_campaign_roll();

-- ==================== permissões ====================

alter table public.campaigns enable row level security;
alter table public.campaign_invites enable row level security;
alter table public.campaign_members enable row level security;
alter table public.campaign_rolls enable row level security;

revoke all on
  public.campaigns, public.campaign_invites, public.campaign_members, public.campaign_rolls
from public, anon, authenticated;

grant select, delete on public.campaigns to authenticated;
grant insert (name, description, image_path), update (name, description, image_path)
  on public.campaigns to authenticated;
grant select on public.campaign_invites to authenticated;
grant select, delete, update (character_id) on public.campaign_members to authenticated;
grant select, insert (id, campaign_id, roll), update (roll) on public.campaign_rolls to authenticated;

drop policy if exists "campaigns_select" on public.campaigns;
create policy "campaigns_select" on public.campaigns
  for select to authenticated
  using (master_id = (select auth.uid()) or public.is_campaign_player(id));

drop policy if exists "campaigns_insert" on public.campaigns;
create policy "campaigns_insert" on public.campaigns
  for insert to authenticated with check (master_id = (select auth.uid()));

drop policy if exists "campaigns_update" on public.campaigns;
create policy "campaigns_update" on public.campaigns
  for update to authenticated
  using (master_id = (select auth.uid())) with check (master_id = (select auth.uid()));

drop policy if exists "campaigns_delete" on public.campaigns;
create policy "campaigns_delete" on public.campaigns
  for delete to authenticated using (master_id = (select auth.uid()));

drop policy if exists "campaign_invites_select" on public.campaign_invites;
create policy "campaign_invites_select" on public.campaign_invites
  for select to authenticated using (public.is_campaign_master(campaign_id));

drop policy if exists "campaign_members_select" on public.campaign_members;
create policy "campaign_members_select" on public.campaign_members
  for select to authenticated
  using (public.is_campaign_master(campaign_id) or public.is_campaign_player(campaign_id));

-- O jogador troca o próprio agente, e só por um que seja dele
drop policy if exists "campaign_members_update" on public.campaign_members;
create policy "campaign_members_update" on public.campaign_members
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      character_id is null
      or exists (
        select 1 from public.characters as ch
        where ch.id = character_id and ch.user_id = (select auth.uid())
      )
    )
  );

-- O jogador sai; o mestre remove
drop policy if exists "campaign_members_delete" on public.campaign_members;
create policy "campaign_members_delete" on public.campaign_members
  for delete to authenticated
  using (user_id = (select auth.uid()) or public.is_campaign_master(campaign_id));

-- O mestre vê todos os lançamentos; os jogadores, todos menos os do mestre.
-- O tempo real do Supabase respeita esta mesma regra.
drop policy if exists "campaign_rolls_select" on public.campaign_rolls;
create policy "campaign_rolls_select" on public.campaign_rolls
  for select to authenticated
  using (
    public.is_campaign_master(campaign_id)
    or (not is_master and public.is_campaign_player(campaign_id))
  );

drop policy if exists "campaign_rolls_insert" on public.campaign_rolls;
create policy "campaign_rolls_insert" on public.campaign_rolls
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (public.is_campaign_master(campaign_id) or public.is_campaign_player(campaign_id))
  );

-- Rolar um dado de novo altera o lançamento já enviado
drop policy if exists "campaign_rolls_update" on public.campaign_rolls;
create policy "campaign_rolls_update" on public.campaign_rolls
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on function
  public.is_campaign_master(uuid),
  public.is_campaign_player(uuid),
  public.create_campaign_invite(uuid),
  public.get_campaign_invite(text),
  public.join_campaign(text, uuid),
  public.get_campaign_people(uuid),
  public.fill_campaign_roll()
from public, anon, authenticated;

grant execute on function
  public.is_campaign_master(uuid),
  public.is_campaign_player(uuid),
  public.create_campaign_invite(uuid),
  public.get_campaign_invite(text),
  public.join_campaign(text, uuid),
  public.get_campaign_people(uuid)
to authenticated;

-- ==================== imagens ====================
-- Bucket público: quem tem o endereço da imagem consegue abri-la.
-- Cada usuário só grava e apaga dentro da própria pasta.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'campaign-images', 'campaign-images', true, 5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "campaign_images_select" on storage.objects;
create policy "campaign_images_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'campaign-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "campaign_images_insert" on storage.objects;
create policy "campaign_images_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'campaign-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "campaign_images_delete" on storage.objects;
create policy "campaign_images_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'campaign-images' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ==================== tempo real ====================

do $$
declare
  table_name text;
begin
  foreach table_name in array array['campaign_rolls', 'campaign_members'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end;
$$;

commit;

-- Faz a API reconhecer as tabelas novas
notify pgrst, 'reload schema';
