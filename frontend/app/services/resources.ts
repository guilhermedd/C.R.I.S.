import { supabase } from "~/lib/supabase";
import type {
  Character,
  CharacterInsert,
  CharacterListItem,
  CharacterUpdate,
  CharacterWithRelations,
  ChildRow,
  ChildTable,
  ChildValues,
  Class,
  ClassWithDetails,
  ClassWithDetailsInsert,
  Origin,
  OriginInsert,
} from "~/types/character";

// ==================== characters ====================

export async function getCharacters(userId: string): Promise<CharacterListItem[]> {
  const { data, error } = await supabase
    .from("characters")
    .select("*, class:classes(name), path:class_paths(name)")
    .eq("user_id", userId)
    .order("name");

  if (error) throw error;
  return data as CharacterListItem[];
}

// Devolve UM personagem (ou null se não existir / não for do usuário)
export async function getCharacter(characterId: string): Promise<Character | null> {
  const { data, error } = await supabase
    .from("characters")
    .select("*")
    .eq("id", characterId)
    .maybeSingle();

  if (error) throw error;
  return data as Character | null;
}

// Mesmo personagem, já com origem, classe e trilha embutidas
export async function getCharacterWithRelations(
  characterId: string,
): Promise<CharacterWithRelations | null> {
  const { data, error } = await supabase
    .from("characters")
    .select("*, origin:origins(*), class:classes(*), path:class_paths(*)")
    .eq("id", characterId)
    .maybeSingle();

  if (error) throw error;
  return data as CharacterWithRelations | null;
}

export async function insertCharacter(character: CharacterInsert): Promise<Character> {
  const { data, error } = await supabase
    .from("characters")
    .insert(character)
    .select("*")
    .single();

  if (error) throw error;
  return data as Character;
}

export async function updateCharacter(
  characterId: string,
  changes: CharacterUpdate,
): Promise<Character> {
  const { data, error } = await supabase
    .from("characters")
    .update(changes)
    .eq("id", characterId)
    .select("*")
    .single();

  if (error) throw error;
  return data as Character;
}

export async function deleteCharacter(characterId: string): Promise<void> {
  const { error } = await supabase.from("characters").delete().eq("id", characterId);
  if (error) throw error;
}

// ==================== ataques, habilidades, rituais e itens ====================

export async function getChildren<T extends ChildTable>(
  table: T,
  characterId: string,
): Promise<ChildRow<T>[]> {
  const { data, error } = await supabase
    .from(table as string)
    .select("*")
    .eq("character_id", characterId)
    .order("position");

  if (error) throw error;
  return data as ChildRow<T>[];
}

export async function insertChild<T extends ChildTable>(
  table: T,
  values: ChildValues,
): Promise<ChildRow<T>> {
  const { data, error } = await supabase.from(table as string).insert(values).select("*").single();

  if (error) throw error;
  return data as ChildRow<T>;
}

// Várias linhas de uma vez, na ordem da lista
export async function insertChildren(
  table: ChildTable,
  characterId: string,
  rows: ChildValues[],
): Promise<void> {
  if (rows.length === 0) return;
  const { error } = await supabase
    .from(table as string)
    .insert(rows.map((row, i) => ({ ...row, character_id: characterId, position: i + 1 })));
  if (error) throw error;
}

export async function updateChild<T extends ChildTable>(
  table: T,
  id: string,
  values: ChildValues,
): Promise<ChildRow<T>> {
  const { data, error } = await supabase
    .from(table as string)
    .update(values)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data as ChildRow<T>;
}

export async function deleteChild(table: ChildTable, id: string): Promise<void> {
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

// ==================== origins (escrita só para administradores) ====================

export async function getOrigins(): Promise<Origin[]> {
  const { data, error } = await supabase.from("origins").select("*").order("name");

  if (error) throw error;
  return data as Origin[];
}

export async function getOrigin(originId: string): Promise<Origin | null> {
  const { data, error } = await supabase
    .from("origins")
    .select("*")
    .eq("id", originId)
    .maybeSingle();

  if (error) throw error;
  return data as Origin | null;
}

export async function insertOrigin(origin: OriginInsert): Promise<Origin> {
  const { data, error } = await supabase
    .from("origins")
    .insert(origin)
    .select("*")
    .single();

  if (error) throw error;
  return data as Origin;
}

// ==================== classes (escrita só para administradores) ====================

const CLASS_WITH_DETAILS = `
  *,
  progression:class_progression(*),
  abilities:class_abilities(*),
  powers:class_powers(*),
  paths:class_paths(*, abilities:class_path_abilities(*))
` as const;

// Todas as classes com os detalhes, para os cards da etapa "Classe"
export async function getClasses(): Promise<ClassWithDetails[]> {
  const { data, error } = await supabase
    .from("classes")
    .select(CLASS_WITH_DETAILS)
    .order("sort_order");

  if (error) throw error;
  return data as ClassWithDetails[];
}

// Salva a classe e todos os detalhes em uma única transação (ver supabase/admin.sql).
// A nova classe entra no fim da lista.
export async function insertClass(newClass: ClassWithDetailsInsert): Promise<Class> {
  const { data, error } = await supabase.rpc("create_class", { payload: newClass });

  if (error) throw error;
  return data as Class;
}

// Uma classe com progressão, habilidades, poderes e trilhas (com as habilidades de cada trilha)
export async function getClassWithDetails(classId: string): Promise<ClassWithDetails | null> {
  const { data, error } = await supabase
    .from("classes")
    .select(CLASS_WITH_DETAILS)
    .eq("id", classId)
    .maybeSingle();

  if (error) throw error;
  return data as ClassWithDetails | null;
}