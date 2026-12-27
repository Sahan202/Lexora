import type { ObjectDetection } from "@tensorflow-models/coco-ssd";
import { describeDetections } from "./object-labels";
import { selectFocusedObject, focusBounds, restoreCropBox } from "./object-focus";

let detector: Promise<ObjectDetection> | undefined;

function loadDetector() {
  if (!detector) {
    detector = (async () => {
      const tf = await import("@tensorflow/tfjs");
      try {
        if (!await tf.setBackend("webgl")) throw new Error("WebGL unavailable");
        await tf.ready();
      } catch {
        await tf.setBackend("cpu");
        await tf.ready();
      }
      const coco = await import("@tensorflow-models/coco-ssd");
      return coco.load({ base: "mobilenet_v2" });
    })().catch(() => {
      detector = undefined;
      throw new Error("The free detection model could not load. Check your internet connection and allow downloads from storage.googleapis.com, then try again. No API key is needed.");
    });
  }
  return detector;
}

export async function recognizeLocally(source: string, onStatus: (status: string) => void) {
  onStatus("Preparing free detection model. The first scan needs an internet download…");
  const model = await loadDetector();
  onStatus("Identifying objects on your device…");
  const photo = new Image();
  photo.src = source;
  await photo.decode();
  try {
    const predictions = await model.detect(photo, 20, 0.72);
    // Magnify the central object and check sideways views, rather than forcing
    // a weak full-frame label when the user holds a small remote horizontally.
    const initial = selectFocusedObject(predictions, photo.naturalWidth, photo.naturalHeight);
    if (!initial || initial.score < 0.9) {
      const crop = { x: Math.round(photo.naturalWidth * 0.15), y: Math.round(photo.naturalHeight * 0.1), width: Math.round(photo.naturalWidth * 0.7), height: Math.round(photo.naturalHeight * 0.8) };
      for (const angle of [0, 90, 270] as const) {
        onStatus(`Checking a closer view (${angle === 0 ? "upright" : `${angle}° rotated`})…`);
        // Let the loading message paint before another inference pass.
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
        const view = document.createElement("canvas");
        view.width = angle === 0 ? crop.width : crop.height;
        view.height = angle === 0 ? crop.height : crop.width;
        const context = view.getContext("2d");
        if (!context) throw new Error("Canvas unavailable");
        context.translate(view.width / 2, view.height / 2);
        context.rotate(angle * Math.PI / 180);
        context.drawImage(photo, crop.x, crop.y, crop.width, crop.height, -crop.width / 2, -crop.height / 2, crop.width, crop.height);
        for (const detection of await model.detect(view, 20, 0.72)) {
          predictions.push({ ...detection, bbox: restoreCropBox(detection.bbox, angle, crop) });
        }
        view.width = view.height = 0;
      }
    }
    const target = selectFocusedObject(predictions, photo.naturalWidth, photo.naturalHeight);
    const result = describeDetections(target ? [target] : []);
    const canvas = document.createElement("canvas");
    canvas.width = photo.naturalWidth;
    canvas.height = photo.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    const blur = Math.max(10, Math.round(canvas.width / 65));
    ctx.filter = `blur(${blur}px)`;
    ctx.drawImage(photo, -blur * 2, -blur * 2, canvas.width + blur * 4, canvas.height + blur * 4);
    ctx.filter = "none";
    if (target) {
      const [x, y, w, h] = focusBounds(target.bbox, canvas.width, canvas.height);
      ctx.drawImage(photo, x, y, w, h, x, y, w, h);
      ctx.strokeStyle = "#9ad6ab";
      ctx.lineWidth = Math.max(2, canvas.width / 400);
      ctx.strokeRect(x, y, w, h);
    }
    return {
      ...result,
      note: target ? "Only the selected central object is shown. People are excluded. Results are estimates, not guarantees. Blur follows a rectangular box; hands inside it may remain visible." : "Could not identify the object confidently. No label was guessed. Hold it upright, move closer, reduce glare, and try again. People are ignored.",
      focusedImage: canvas.toDataURL("image/jpeg", 0.85),
    };
  } catch {
    throw new Error("On-device detection could not finish. Try a smaller photo or a browser with WebGL support.");
  } finally {
    photo.src = "";
  }
}
