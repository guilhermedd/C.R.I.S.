-- Fichas de Ordem Paranormal RPG 2 (playtest).
-- Execute no SQL Editor do Supabase, depois de campaigns.sql. Pode ser executado mais de uma vez.

begin;

-- Nulo = ficha da 1ª edição. Preenchido = ficha de Ordem 2, com atributos, perícias,
-- perfil e relacionamentos. Vida e determinação continuam nas colunas de sempre,
-- então o escudo do mestre funciona igual para as duas edições.
alter table public.characters add column if not exists op2 jsonb;

alter table public.characters drop constraint if exists characters_op2_check;
alter table public.characters add constraint characters_op2_check
  check (op2 is null or (jsonb_typeof(op2) = 'object' and length(op2::text) <= 20000));

grant insert (op2), update (op2) on public.characters to authenticated;

-- Igual à de campaigns.sql, mas identifica as fichas de Ordem 2 na lista de participantes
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
         ch.id, ch.name, ch.avatar_url,
         case when ch.op2 is not null then 'Ordem 2' else k.name end, ch.nex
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

commit;

-- Faz a API reconhecer a coluna nova
notify pgrst, 'reload schema';
