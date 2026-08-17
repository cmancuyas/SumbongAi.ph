export async function compressImage(file: File, maxEdge = 1280): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not process image");
  context.drawImage(bitmap, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (next) => (next ? resolve(next) : reject(new Error("Could not compress image"))),
      "image/jpeg",
      0.82,
    );
  });

  return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
}

export async function uploadMarketImage(file: File) {
  const compressed = await compressImage(file);
  const form = new FormData();
  form.append("file", compressed);
  const response = await fetch("/api/market/upload", { method: "POST", body: form });
  const payload = (await response.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!response.ok || !payload?.url) {
    throw new Error(payload?.error ?? "Upload failed");
  }
  return payload.url;
}
