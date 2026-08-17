import { compressImage } from "@/lib/market/image";

export async function uploadFloodImage(file: File) {
  const compressed = await compressImage(file);
  const form = new FormData();
  form.append("file", compressed);
  const response = await fetch("/api/flood/upload", { method: "POST", body: form });
  const payload = (await response.json().catch(() => null)) as
    | { url?: string; error?: string }
    | null;
  if (!response.ok || !payload?.url) {
    throw new Error(payload?.error ?? "Upload failed");
  }
  return payload.url;
}
