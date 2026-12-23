import { imageUrl, removeImage, uploadImage } from "~/services/images";

// As fotos dos agentes usam o bucket das campanhas: cada usuário já grava na própria pasta
const BUCKET = "campaign-images";

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  return imageUrl(BUCKET, await uploadImage(BUCKET, userId, file));
}

// Fotos de outros sites não estão no nosso armazenamento e são ignoradas
export async function removeAvatar(userId: string, url: string | null) {
  const path = url?.split(`/${BUCKET}/`)[1];
  if (path?.startsWith(`${userId}/`)) await removeImage(BUCKET, path);
}
