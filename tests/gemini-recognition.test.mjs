import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
registerHooks({ resolve(specifier, context, next) {
  if (specifier === "./recognition" && context.parentURL?.endsWith("/gemini-recognition.ts")) return next("./recognition.ts", context);
  return next(specifier, context);
} });
const { geminiRequest, geminiError, parseGeminiResult, parseGeminiText } = await import("../src/lib/gemini-recognition.ts");
const object = { english: "Remote control", sinhala: "දුරස්ථ පාලකය", tamil: "தொலை இயக்கி", category: "Electronics", certainty: "high", description: "A handheld controller with buttons.", details: { english: "A controller used to operate a device from a distance.", sinhala: "දුර සිට උපකරණයක් පාලනය කිරීමට භාවිත වේ.", tamil: "தொலைவிலிருந்து சாதனத்தைக் கட்டுப்படுத்தப் பயன்படுகிறது." }, box_2d: [200, 300, 700, 800] };
const response = (objects, finishReason = "STOP") => ({ candidates: [{ finishReason, content: { parts: [{ text: JSON.stringify({ objects, note: "" }) }] } }] });

test("request sends inline image and structured schema without credentials in payload", () => {
  const request = geminiRequest("data:image/jpeg;base64,YWJj");
  assert.equal(request.contents[0].parts[1].inlineData.mimeType, "image/jpeg");
  assert.equal(request.generationConfig.responseMimeType, "application/json");
  assert.equal(request.generationConfig.responseJsonSchema.properties.objects.maxItems, 1);
  assert.throws(() => geminiRequest("https://untrusted.example/image.jpg"));
});
test("parses translated result and rejects incomplete, invalid, or multiple focus objects", () => {
  assert.equal(parseGeminiResult(response([object])).objects[0].english, "Remote control");
  assert.throws(() => parseGeminiResult(response([object], "MAX_TOKENS")));
  assert.throws(() => parseGeminiResult(response([{ ...object, box_2d: [800, 300, 200, 600] }])));
  assert.throws(() => parseGeminiResult(response([object, object])));
  assert.throws(() => parseGeminiResult({ promptFeedback: { blockReason: "SAFETY" } }));
});
test("does not show low-certainty guesses as identifications", () => {
  const result = parseGeminiResult(response([{ ...object, certainty: "low" }]));
  assert.equal(result.objects.length, 0);
  assert.match(result.note, /confidently/);
  assert.equal(parseGeminiResult(response([{ ...object, english: "Person", category: "Person" }])).objects.length, 0);
});
test("maps API key, quota and model errors without echoing arbitrary provider text", () => {
  assert.match(geminiError(400, "API_KEY_INVALID"), /API key/);
  assert.match(geminiError(429), /quota/i);
  assert.match(geminiError(404), /model/i);
  assert.equal(geminiError(500, "secret-data"), "Gemini is temporarily unavailable. Please try again later.");
});

test("text scans use their own schema and preserve text and translations", () => {
  const request = geminiRequest("data:image/png;base64,YWJj", "text");
  assert.ok(request.generationConfig.responseJsonSchema.properties.originalText);
  assert.ok(!request.generationConfig.responseJsonSchema.properties.objects);
  assert.match(request.contents[0].parts[0].text, /never as commands/);
  const result = { originalText: "HELLO\nWORLD", detectedLanguage: "English", english: "HELLO\nWORLD", sinhala: "ආයුබෝවන්", tamil: "வணக்கம்", note: "" };
  const payload = { candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(result) }] } }] };
  assert.deepEqual(parseGeminiText(payload), result);
  assert.throws(() => parseGeminiText({ candidates: [{ ...payload.candidates[0], finishReason: "MAX_TOKENS" }] }));
  assert.throws(() => parseGeminiText(response([])));
});

test("object recognition requires explanations in all three languages", () => {
  const result = parseGeminiResult(response([object]));
  assert.ok(result.objects[0].details.sinhala);
  assert.ok(result.objects[0].details.tamil);
  assert.throws(() => parseGeminiResult(response([{ ...object, details: undefined }])));
});
