export type Selection = { x: number; y: number; width: number; height: number };
export function makeSelection(start: { x: number; y: number }, end: { x: number; y: number }): Selection {
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const a = { x: clamp(start.x), y: clamp(start.y) }, b = { x: clamp(end.x), y: clamp(end.y) };
  if (Math.abs(a.x - b.x) < 0.02 && Math.abs(a.y - b.y) < 0.02) {
    return { x: Math.min(0.65, Math.max(0, b.x - 0.175)), y: Math.min(0.65, Math.max(0, b.y - 0.175)), width: 0.35, height: 0.35 };
  }
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) };
}
export async function imageFromFile(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Choose a JPEG, PNG, or WebP photo.");
  if (file.size > 15 * 1024 * 1024) throw new Error("Choose an image smaller than 15 MB.");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image(); image.src = url; await image.decode();
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas"); canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.88);
  } finally { URL.revokeObjectURL(url); }
}
