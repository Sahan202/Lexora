import nextEnv from "@next/env";
const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());
const key = process.env.OPENAI_API_KEY?.trim();
const model = process.env.OPENAI_MODEL?.trim() || "gpt-4.1-mini";
const imageMode = process.argv.includes("--image");
const explicitJson = process.argv.includes("--explicit-json");
if (!key) {
  console.log("OPENAI_API_KEY is missing.");
  process.exitCode = 1;
} else {
  try {
    let payload = { model, store: false, max_output_tokens: 16, input: "Reply with OK." };
    if (imageMode) {
      const { default: sharp } = await import("sharp");
      const image = await sharp({ create: { width: 64, height: 64, channels: 3, background: "#25704c" } }).png().toBuffer();
      payload = {
        model, store: false, max_output_tokens: 128,
        instructions: "Describe the image. Return only JSON with objects and note fields.",
        input: [{ role: "user", content: [
          { type: "input_text", text: explicitJson ? "Describe this image. Return JSON." : "What objects can you see? Translate their names into all three languages." },
          { type: "input_image", image_url: `data:image/png;base64,${image.toString("base64")}`, detail: "auto" },
        ] }],
        text: { format: { type: "json_object" } },
      };
    }
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(30_000),
      body: JSON.stringify(payload),
    });
    const body = await response.json();
    // Never print raw provider messages: authentication errors can contain keys.
    const safe = value => typeof value === "string" && /^[a-zA-Z0-9_.-]{1,100}$/.test(value) ? value : undefined;
    console.log(JSON.stringify({ status: response.status, success: response.ok, code: safe(body.error?.code), type: safe(body.error?.type), parameter: safe(body.error?.param), jsonInstructionError: /json/i.test(body.error?.message || ""), imageError: /image/i.test(body.error?.message || ""), unsupportedError: /not supported|unsupported/i.test(body.error?.message || "") }));
  } catch {
    console.log("Network check failed; no API response received.");
    process.exitCode = 1;
  }
}
