import { NextRequest, NextResponse } from "next/server";
import { isSameOrigin } from "@/lib/request-origin";
import { geminiRequest, geminiError, parseGeminiResult, parseGeminiText } from "@/lib/gemini-recognition";



const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function handleVisionRequest(request: NextRequest, mode: "object" | "text") {
  if (!isSameOrigin(request.headers.get("origin"), request.headers.get("host"), request.nextUrl.protocol)) return error("Cross-origin requests are not allowed.", 403);
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return error("Add your Gemini API key to GEMINI_API_KEY in .env.local and restart the server. An OpenAI key cannot be used for Gemini.", 503);
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  if (!/^[a-zA-Z0-9._-]+$/.test(model)) return error("GEMINI_MODEL must be a valid Gemini model ID.", 503);
  try {
    const reader = request.body?.getReader();
    if (!reader) return error("Image is missing.", 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 3_000_000) { await reader.cancel(); return error("Image is too large. Choose a smaller photo.", 413); }
      chunks.push(value);
    }
    let payload;
    try {
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if (typeof body.image !== "string") return error("Image is missing.", 400);
      payload = geminiRequest(body.image, mode);
    } catch { return error("Please choose a valid JPEG, PNG, or WebP image.", 400); }
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(payload), signal: AbortSignal.timeout(45_000),
    });
    if (!response.ok) {
      const failure = await response.json().catch(() => null);
      const reason = failure?.error?.details?.find((detail: { reason?: string }) => detail.reason)?.reason;
      // Never expose raw provider messages, credentials or private inputs.
      return error(geminiError(response.status, reason), response.status === 429 ? 429 : 502);
    }
    try { return NextResponse.json(mode === "text" ? parseGeminiText(await response.json()) : parseGeminiResult(await response.json()), { headers: { "Cache-Control": "no-store" } }); }
    catch { return error("Gemini did not return a complete result. Try a clearer, closer photo.", 502); }
  } catch { return error("Could not connect to Gemini or the request timed out. Check your connection and try again.", 502); }
}
