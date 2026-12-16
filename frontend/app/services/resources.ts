import { supabase } from "../lib/supabase";
import type { Character, CharacterInsert } from "~/types/character";

export async function getCharacters(user_id: string) {
  const { data, error } = await supabase
    .from("characters")
    .select("*")
    .eq("user_id", user_id)
    .order("name");

  if (error) {
    throw error;
  }

  return data;
}

export async function getCharacter(characterId: string) {
  const { data, error } = await supabase
    .from("characters")
    .select("*")
    .eq("id", characterId);

  if (error) {
    throw error;
  }

  return data;
}

export async function deleteCharacter(characterId: string) {
  const { data, error } = await supabase
    .from("characters")
    .delete()
    .eq("id", characterId)
    .select("id")
    .single();

  if (error) {
    throw error;
  }
}

export async function insertCharacter(
    character: CharacterInsert
): Promise<Character> {
    const { data, error } = await supabase
        .from("characters")
        .insert(character)
        .select("*")
        .single();

    if (error) throw error;

    return data;
}