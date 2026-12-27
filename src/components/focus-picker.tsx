"use client";
import { useEffect, useRef, useState } from "react";
import { Focus, X } from "lucide-react";
import { makeSelection, type Selection } from "@/lib/image-selection";

export function FocusPicker({ source, onClose, onConfirm }: { source: string; onClose: () => void; onConfirm: (source: string) => void }) {
  const [selection, setSelection] = useState<Selection>({ x: 0.2, y: 0.2, width: 0.6, height: 0.6 });
  const [error, setError] = useState("");
  const image = useRef<HTMLImageElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        const controls = closeButton.current?.closest("section")?.querySelectorAll<HTMLElement>("button:not(:disabled),input:not(:disabled)");
        if (!controls?.length) return;
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); previous?.focus(); };
  }, [onClose]);
  function point(event: React.PointerEvent<HTMLDivElement>) { const bounds = event.currentTarget.getBoundingClientRect(); return { x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height }; }
  function confirm() {
    if (!image.current?.naturalWidth || selection.width < 0.03 || selection.height < 0.03) { setError("Select a larger area around the object."); return; }
    const canvas = document.createElement("canvas"), photo = image.current;
    const x = Math.round(selection.x * photo.naturalWidth), y = Math.round(selection.y * photo.naturalHeight);
    canvas.width = Math.max(1, Math.round(selection.width * photo.naturalWidth)); canvas.height = Math.max(1, Math.round(selection.height * photo.naturalHeight));
    canvas.getContext("2d")?.drawImage(photo, x, y, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
    onConfirm(canvas.toDataURL("image/jpeg", 0.9));
  }
  return <div className="modal-backdrop"><section className="focus-modal" role="dialog" aria-modal="true" aria-labelledby="focus-title"><div className="feature-heading"><div><h2 id="focus-title">Choose your object</h2><p>Tap an object or drag a box around it. Use the selection, then scan when you are ready.</p></div><button ref={closeButton} className="icon-button" onClick={onClose} aria-label="Close focus picker"><X size={18}/></button></div><div className="focus-image-scroll"><div className="focus-selection" onPointerDown={event => { start.current = point(event); event.currentTarget.setPointerCapture(event.pointerId); setSelection(makeSelection(start.current, start.current)); }} onPointerMove={event => { if (start.current) setSelection(makeSelection(start.current, point(event))); }} onPointerUp={event => { if (start.current) setSelection(makeSelection(start.current, point(event))); start.current = null; }} onPointerCancel={() => { start.current = null; }}><img ref={image} src={source} alt="Select the object to identify" draggable={false}/><div className="selection-box" style={{ left: `${selection.x * 100}%`, top: `${selection.y * 100}%`, width: `${selection.width * 100}%`, height: `${selection.height * 100}%` }}/></div></div><div className="focus-adjust"><span>Keyboard / precise adjustment</span>{(["x", "y", "width", "height"] as const).map(field => <label key={field}>{field}<input type="range" min="0" max="100" value={Math.round(selection[field] * 100)} onChange={event => { const value = Number(event.target.value) / 100; setSelection(previous => { const next = { ...previous, [field]: value }; next.x = Math.min(next.x, 1 - next.width); next.y = Math.min(next.y, 1 - next.height); return next; }); }}/></label>)}</div>{error && <p role="alert">{error}</p>}<div className="feature-actions"><button className="upload-button" onClick={() => setSelection({ x: 0, y: 0, width: 1, height: 1 })}>Select full photo</button><button className="primary-button" onClick={confirm}><Focus size={17}/> Use selection</button></div></section></div>;
}
