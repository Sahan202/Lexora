import { geminiResultSchema } from "./gemini-recognition";

export async function recognizeWithGemini(source: string, onStatus: (status: string) => void, signal?: AbortSignal) {
  onStatus("Identifying the object with Gemini…");
  const response = await fetch("/api/recognize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: source }), signal: signal || AbortSignal.timeout(55_000) });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Gemini could not identify this photo.");
  const result = geminiResultSchema.parse(body);
  const photo = new Image(); photo.src = source; await photo.decode();
  signal?.throwIfAborted();
  const canvas = document.createElement("canvas"); canvas.width = photo.naturalWidth; canvas.height = photo.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not prepare the focused photo.");
  const blur = Math.max(10, Math.round(canvas.width / 65));
  ctx.filter = `blur(${blur}px)`;
  ctx.drawImage(photo, -blur * 2, -blur * 2, canvas.width + blur * 4, canvas.height + blur * 4);
  ctx.filter = "none";
  const object = result.objects[0];
  if (object) {
    const [y1, x1, y2, x2] = object.box_2d;
    const x = x1 / 1000 * canvas.width, y = y1 / 1000 * canvas.height;
    const width = (x2 - x1) / 1000 * canvas.width, height = (y2 - y1) / 1000 * canvas.height;
    ctx.drawImage(photo, x, y, width, height, x, y, width, height);
    ctx.strokeStyle = "#a4b8ff"; ctx.lineWidth = Math.max(2, canvas.width / 400); ctx.strokeRect(x, y, width, height);
  }
  return { ...result, focusedImage: canvas.toDataURL("image/jpeg", 0.85) };
}
