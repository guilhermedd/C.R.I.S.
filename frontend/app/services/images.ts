import { supabase } from "~/lib/supabase";

type Bucket = "campaign-images" | "threat-images";

export const imageUrl = (bucket: Bucket, path: string) =>
  supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;

export async function uploadImage(bucket: Bucket, folder: string, file: File): Promise<string> {
  const path = `${folder}/${crypto.randomUUID()}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { contentType: file.type });

  if (error) throw error;
  return path;
}

// Uma imagem que sobrar não atrapalha ninguém, então a falha só é registrada
export async function removeImage(bucket: Bucket, path: string | null) {
  if (!path) return;
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) console.error("Erro ao apagar imagem:", error);
}
