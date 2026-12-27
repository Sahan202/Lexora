# Lexora — Gemini object recognition

Next.js camera/upload app with English, Sinhala and Tamil object names, dark navy UI, and background blur around the recognized object.

## Setup

```powershell
cd "H:\Project 11\Project 11\finder-next"
npm ci
# Copy .env.example to .env.local, then configure:
# GEMINI_API_KEY=your Google AI Studio API key
# GEMINI_MODEL=gemini-3.5-flash-lite
npm run dev
```

Get a Gemini key at https://aistudio.google.com/apikey. An OpenAI key cannot be used. Never paste a secret into chat or a NEXT_PUBLIC variable. Existing OpenAI configuration is preserved but unused. Restart the server after configuring the key. The model is configurable for your account's available vision and structured-output models. Free-tier availability and quota depend on the Google account and model; usage can incur charges.

## Behavior and privacy

- Capture or upload JPEG, PNG or WebP. Images are resized to at most 1280px before recognition.
- Photos are sent through the Next.js server to Google Gemini only after selecting Scan this object or Scan & translate. Capturing, uploading and cropping only prepare a preview. Opening the camera does not stream images to Google.
- The complete selected photo, including background people, is sent to Google. People are excluded from identification results, not removed before transmission. Google provider terms and retention policies apply.
- Identifies the main shown object, not the holder or background. Requests translated names and visible supporting evidence. Weak/uncertain guesses are suppressed; exact brands/models/operating systems require visual evidence.
- Google returns normalized object coordinates. Browser draws the box and blurs the surroundings. This is rectangular focus, not segmentation; hands/background inside the box may remain visible.
- No server-side photo storage. Session history holds twelve focused images in browser memory and clears on refresh.
- Camera requires HTTPS or localhost. Google fonts are optional external downloads.
- Recognition and translation are probabilistic; no guarantee of identifying every item correctly.

The Gemini route uses bounded request size, same-origin checks, server-only key handling, JSON schema validation, timeouts and safe provider error mapping. Before public deployment, add authentication and shared API rate/usage limits. Previous local detection modules remain available in source but are not used by the current UI; no automatic provider fallback occurs.

## Validation

```powershell
npm run type-check
npm test # Test runner requires Node.js 24+
npm run build
```

Live Google recognition requires a valid Gemini key and quota. Model-response parsing and request construction can be tested without contacting Google.

References: https://ai.google.dev/gemini-api/docs/image-understanding and https://ai.google.dev/gemini-api/docs/structured-output

## New workspace tools

- **Listen:** Each object name has an English/Sinhala/Tamil read-aloud control. Uses browser/system speech voices, with no extra app audio API. Available languages depend on installed voices; unavailable languages show No voice instead of using the wrong language. Speech may use the operating system or browser's online voice service.
- **Choose object:** After a capture/upload, tap the photo or choose Choose object. Tap to create a box, drag to resize the selection, or use keyboard sliders. Use selection prepares the cropped preview. Select Scan this object to send it to Gemini and consume API quota. The selected source photo is retained in session memory for that scan.
- **Object details:** Expand View details & uses for short explanations in all three languages, returned with the recognition response. These descriptions are generated and can be mistaken.
- **Text scan:** Separate navigation workspace with upload, camera capture, crop, explicit Scan & translate, original transcription, detected language, English/Sinhala/Tamil translations, copy and read-aloud controls. Uses the same Gemini key through /api/text-scan. Printed instructions are treated as untrusted content. Long source text is limited to the first 4000 characters; unclear text is marked instead of invented. Verify important text against the photo.

Text scans and selected-object crops are sent to Google only on explicit scan/identify actions. Closing Text scan stops its camera and cancels the browser's pending request, though a request already received by Google can still consume quota. Text scan state is cleared on leaving the section; object session history continues to work.

## Guided scan flow

Object photos are now previewed before any request. Take/upload a photo, optionally choose a crop, then choose Scan this object. Use selection prepares the crop without contacting Gemini; the Scan button sends it. Clear photo starts over. Scan again reruns recognition. Cancel scan stops waiting and preserves the photo; Google may still count a request already received. Leaving the object workspace cancels its pending browser request. Mobile results scroll into view after a successful scan.

Mobile navigation is fixed at the bottom with visible Discover, Text scan and Scan history labels. Text results have accessible Original/English/Sinhala/Tamil tabs with keyboard arrows; Copy text and Listen work on the selected language. Missing speech voices show device language-setting guidance.
