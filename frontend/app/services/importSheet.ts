import type { ImportedSheet } from "~/lib/crisImport";
import { removeAvatar, uploadAvatar } from "~/services/avatars";
import { downloadCrisPhoto } from "~/services/cris";
import { deleteCharacter, insertCharacter, insertChildren } from "~/services/resources";

export type PhotoResult = "copied" | "none" | "failed";

// Salva a ficha inteira ou nada: se uma parte falhar, o que já entrou é desfeito
export async function saveImportedSheet(
  userId: string,
  sheet: ImportedSheet,
): Promise<{ id: string; photo: PhotoResult }> {
  let avatar: string | null = null;
  let photo: PhotoResult = "none";

  if (sheet.photoUrl) {
    photo = "failed";
    const file = await downloadCrisPhoto(sheet.photoUrl);
    if (file) {
      try {
        avatar = await uploadAvatar(userId, file);
        photo = "copied";
      } catch (err) {
        console.error("Erro ao copiar a foto:", err); // a ficha vale mais que a foto
      }
    }
  }

  let id: string | null = null;
  try {
    // Sem cópia, fica o endereço original, que funciona enquanto o C.R.I.S. existir
    const avatar_url = avatar ?? (sheet.photoUrl.startsWith("https://") ? sheet.photoUrl : null);
    id = (await insertCharacter({ ...sheet.character, avatar_url })).id;

    await insertChildren("character_attacks", id, sheet.attacks);
    await insertChildren("character_abilities", id, sheet.abilities);
    await insertChildren("character_rituals", id, sheet.rituals);
    await insertChildren("character_items", id, sheet.items);
    return { id, photo };
  } catch (err) {
    if (id) await deleteCharacter(id).catch((e) => console.error("Erro ao desfazer importação:", e));
    await removeAvatar(userId, avatar);
    throw err;
  }
}
