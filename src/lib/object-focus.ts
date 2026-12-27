export type FocusDetection = { class: string; score: number; bbox: [number, number, number, number] };

export function selectFocusedObject(detections: FocusDetection[], width: number, height: number) {
  if (width <= 0 || height <= 0) return undefined;
  return detections.filter(item => {
    const [x, y, w, h] = item.bbox;
    return item.class !== "person" && Number.isFinite(item.score) && item.score >= 0.72
      && item.bbox.every(Number.isFinite) && w > 0 && h > 0
      && x < width && y < height && x + w > 0 && y + h > 0
      && Math.abs((x + w / 2) / width - 0.5) <= 0.3
      && Math.abs((y + h / 2) / height - 0.5) <= 0.35;
  }).sort((a, b) => rank(b) - rank(a))[0];

  function rank(item: FocusDetection) {
    const [x, y, w, h] = item.bbox;
    const distance = Math.hypot((x + w / 2) / width - 0.5, (y + h / 2) / height - 0.5);
    return item.score - distance * 2 - Math.min(1, w * h / (width * height)) * 0.6;
  }
}

export function restoreCropBox(box: FocusDetection["bbox"], angle: 0 | 90 | 270, crop: { x: number; y: number; width: number; height: number }): FocusDetection["bbox"] {
  const [x, y, w, h] = box;
  if (angle === 90) return [crop.x + y, crop.y + crop.height - x - w, h, w];
  if (angle === 270) return [crop.x + crop.width - y - h, crop.y + x, h, w];
  return [crop.x + x, crop.y + y, w, h];
}

export function focusBounds(box: FocusDetection["bbox"], width: number, height: number) {
  const x = Math.max(0, Math.min(width, box[0]));
  const y = Math.max(0, Math.min(height, box[1]));
  return [x, y, Math.max(0, Math.min(width, box[0] + box[2]) - x), Math.max(0, Math.min(height, box[1] + box[3]) - y)] as const;
}
