import nextEnv from "@next/env";
import { registerHooks } from "node:module";
import sharp from "sharp";

registerHooks({ resolve(specifier, context, next) {
  if (specifier === "./recognition" && context.parentURL?.endsWith("/gemini-recognition.ts")) return next("./recognition.ts", context);
  return next(specifier, context);
} });
const { geminiRequest, parseGeminiResult, geminiError } = await import("../src/lib/gemini-recognition.ts");
nextEnv.loadEnvConfig(process.cwd());
const key = process.env.GEMINI_API_KEY?.trim();
const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
if (!key) {
  console.log("GEMINI_API_KEY is missing."); process.exitCode = 1;
} else {
  try {
    const image = await sharp({ create: { width: 128, height: 128, channels: 3, background: "#c4c4c4" } }).png().toBuffer();
    const payload = geminiRequest(`data:image/png;base64,${image.toString("base64")}`);
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(payload), signal: AbortSignal.timeout(45_000),
    });
    const body = await response.json();
    if (!response.ok) {
      const reason = body.error?.details?.find(detail => detail.reason)?.reason;
      console.log(JSON.stringify({ status: response.status, message: geminiError(response.status, reason) }));
      process.exitCode = 1;
    } else {
      const result = parseGeminiResult(body);
      console.log(JSON.stringify({ status: response.status, schemaValid: true, objects: result.objects.length, test: "synthetic blank image" }));
    }
  } catch {
    console.log("Gemini connection or response validation failed. No credentials or raw response logged."); process.exitCode = 1;
  }
}
