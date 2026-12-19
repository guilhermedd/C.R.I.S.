-- Administradores: somente eles podem adicionar classes e origens.
-- Execute no SQL Editor do Supabase. Pode ser executado mais de uma vez.

begin;

-- Tabela separada de "profiles" para que ninguém consiga se promover
-- editando o próprio perfil. Não há política nem permissão de escrita:
-- administradores são definidos apenas pelo SQL Editor.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- A leitura já é liberada pelas políticas "..._read" de cada tabela.
-- Aqui só entra a inserção, exclusiva de administradores.
grant insert on
  public.origins,
  public.classes,
  public.class_progression,
  public.class_abilities,
  public.class_powers,
  public.class_paths,
  public.class_path_abilities
to authenticated;

drop policy if exists "origins_insert_admin" on public.origins;
create policy "origins_insert_admin" on public.origins
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "classes_insert_admin" on public.classes;
create policy "classes_insert_admin" on public.classes
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "class_progression_insert_admin" on public.class_progression;
create policy "class_progression_insert_admin" on public.class_progression
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "class_abilities_insert_admin" on public.class_abilities;
create policy "class_abilities_insert_admin" on public.class_abilities
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "class_powers_insert_admin" on public.class_powers;
create policy "class_powers_insert_admin" on public.class_powers
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "class_paths_insert_admin" on public.class_paths;
create policy "class_paths_insert_admin" on public.class_paths
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "class_path_abilities_insert_admin" on public.class_path_abilities;
create policy "class_path_abilities_insert_admin" on public.class_path_abilities
  for insert to authenticated with check ((select public.is_admin()));

-- Cria a classe com progressão, habilidades, poderes e trilhas em uma única
-- transação: se algo falhar, nada é salvo. Roda com as permissões de quem
-- chama, então as políticas acima continuam valendo.
create or replace function public.create_class(payload jsonb)
returns public.classes
language plpgsql
security invoker
set search_path = ''
as $$
declare
  new_class public.classes;
  path_item record;
  new_path_id uuid;
begin
  insert into public.classes (
    name, description, famous_characters, sort_order,
    hp_base, hp_attribute, hp_per_nex,
    effort_base, effort_attribute, effort_per_nex,
    sanity_base, sanity_per_nex,
    trained_skills_base, trained_skills_attribute, proficiencies
  )
  select
    c.name, c.description, c.famous_characters,
    (select coalesce(max(k.sort_order), 0) + 1 from public.classes k),
    c.hp_base, c.hp_attribute, c.hp_per_nex,
    c.effort_base, c.effort_attribute, c.effort_per_nex,
    c.sanity_base, c.sanity_per_nex,
    c.trained_skills_base, c.trained_skills_attribute, c.proficiencies
  from jsonb_to_record(payload) as c(
    name text, description text, famous_characters text,
    hp_base integer, hp_attribute text, hp_per_nex integer,
    effort_base integer, effort_attribute text, effort_per_nex integer,
    sanity_base integer, sanity_per_nex integer,
    trained_skills_base integer, trained_skills_attribute text, proficiencies text
  )
  returning * into new_class;

  insert into public.class_progression (class_id, nex, gains)
  select new_class.id, (i.item ->> 'nex')::integer, i.item ->> 'gains'
  from jsonb_array_elements(payload -> 'progression') as i(item);

  insert into public.class_abilities (class_id, name, description, position)
  select new_class.id, i.item ->> 'name', i.item ->> 'description', i.ord
  from jsonb_array_elements(payload -> 'abilities') with ordinality as i(item, ord);

  insert into public.class_powers (class_id, name, description, prerequisite, position)
  select new_class.id, i.item ->> 'name', i.item ->> 'description',
         i.item ->> 'prerequisite', i.ord
  from jsonb_array_elements(payload -> 'powers') with ordinality as i(item, ord);

  for path_item in
    select i.item, i.ord
    from jsonb_array_elements(payload -> 'paths') with ordinality as i(item, ord)
  loop
    insert into public.class_paths (class_id, name, description, requirement, position)
    values (
      new_class.id, path_item.item ->> 'name', path_item.item ->> 'description',
      path_item.item ->> 'requirement', path_item.ord
    )
    returning id into new_path_id;

    insert into public.class_path_abilities (path_id, nex, name, description)
    select new_path_id, (i.item ->> 'nex')::integer, i.item ->> 'name',
           i.item ->> 'description'
    from jsonb_array_elements(path_item.item -> 'abilities') as i(item);
  end loop;

  return new_class;
end;
$$;

revoke all on function public.create_class(jsonb) from public, anon;
grant execute on function public.create_class(jsonb) to authenticated;

commit;

-- Faz a API reconhecer a função nova
notify pgrst, 'reload schema';

-- Para tornar alguém administrador, troque o nome e execute:
--
-- insert into public.admins (user_id)
-- select id from public.profiles where username = 'nome_do_usuario'
-- on conflict do nothing;
