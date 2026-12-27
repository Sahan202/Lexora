import sharp from "sharp";

const image = await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="260"><rect width="800" height="260" fill="white"/><text x="60" y="155" font-size="84" font-family="Arial" fill="black">HELLO WORLD</text></svg>')).png().toBuffer();
const response = await fetch("http://localhost:3000/api/text-scan", {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ image: `data:image/png;base64,${image.toString("base64")}` }), signal: AbortSignal.timeout(60_000),
});
const result = await response.json();
if (!response.ok) { console.log(JSON.stringify({ status: response.status, error: result.error })); process.exitCode = 1; }
else {
  const textMatches = /HELLO\s+WORLD/i.test(result.originalText || "");
  const translated = !!result.english && /[\u0D80-\u0DFF]/.test(result.sinhala) && /[\u0B80-\u0BFF]/.test(result.tamil);
  console.log(JSON.stringify({ status: response.status, syntheticTextRead: textMatches, translationsPresent: translated }));
  if (!textMatches || !translated) process.exitCode = 1;
}
