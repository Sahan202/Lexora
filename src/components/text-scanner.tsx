"use client";
import { useEffect, useRef, useState } from "react";
import { Camera, Focus, Languages, LoaderCircle, ScanText, Upload, X } from "lucide-react";
import { textScanSchema } from "@/lib/gemini-recognition";
import type { z } from "zod";
import { imageFromFile } from "@/lib/image-selection";
import { FocusPicker } from "./focus-picker";
import { TextResultView } from "./text-result-view";

export function TextScanner() {
  const [image, setImage] = useState("");
  const [camera, setCamera] = useState(false);
  const [starting, setStarting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [focus, setFocus] = useState(false);
  const [result, setResult] = useState<z.infer<typeof textScanSchema> | null>(null);
  const video = useRef<HTMLVideoElement>(null), file = useRef<HTMLInputElement>(null);
  const stream = useRef<MediaStream | null>(null), abort = useRef<AbortController | null>(null);
  const alive = useRef(true), pending = useRef(false);
  const canceled = useRef(false);
  useEffect(() => { alive.current = true; return () => { alive.current = false; stream.current?.getTracks().forEach(track => track.stop()); abort.current?.abort(); }; }, []);
  function stop() { stream.current?.getTracks().forEach(track => track.stop()); stream.current = null; setCamera(false); }
  async function open() {
    if (starting || busy) return;
    setStarting(true); setError(""); stop();
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera requires localhost or HTTPS. You can upload a photo instead.");
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1600 } }, audio: false });
      if (!alive.current) { media.getTracks().forEach(track => track.stop()); return; }
      stream.current = media; setCamera(true);
      if (video.current) { video.current.srcObject = media; await video.current.play(); }
    } catch { stop(); setError("Could not open the camera. Check browser permission, or upload a photo."); }
    finally { if (alive.current) setStarting(false); }
  }
  function capture() {
    const source = video.current;
    if (!source?.videoWidth) return;
    const canvas = document.createElement("canvas"), scale = Math.min(1, 1600 / source.videoWidth);
    canvas.width = Math.round(source.videoWidth * scale); canvas.height = Math.round(source.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(source, 0, 0, canvas.width, canvas.height);
    setImage(canvas.toDataURL("image/jpeg", 0.9)); setResult(null); stop();
  }
  async function upload(photo?: File) {
    if (!photo || busy) return;
    setError(""); setResult(null);
    try { const source = await imageFromFile(photo); stop(); setImage(source); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not open the image."); }
  }
  async function scan() {
    if (!image || pending.current) return;
    pending.current = true; canceled.current = false; setBusy(true); setError(""); setMessage(""); setResult(null);
    const controller = new AbortController(); abort.current = controller;
    const timer = window.setTimeout(() => controller.abort(), 55_000);
    try {
      const response = await fetch("/api/text-scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image }), signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Text scan failed.");
      const parsed = textScanSchema.parse(data);
      if (alive.current) setResult(parsed);
    } catch (cause) { if (alive.current) setError(controller.signal.aborted ? canceled.current ? "Scan stopped. Your photo is ready to try again." : "Text scan timed out. Try a smaller area." : cause instanceof Error ? cause.message : "Text scan failed."); }
    finally { clearTimeout(timer); pending.current = false; if (alive.current) setBusy(false); }
  }
  async function copy(text: string) { try { await navigator.clipboard.writeText(text); setMessage("Text copied."); } catch { setMessage("Clipboard unavailable. Select the text and copy it manually."); } }
  return <section className="text-scanner"><div className="text-scan-intro"><span className="panel-icon"><ScanText size={20}/></span><div><h2>Read it. Understand it.</h2><p>Scan a label, sign, or page. Get the original text and translations in three languages.</p></div></div><div className="text-scan-grid"><section className="camera-panel"><div className="panel-heading"><span><Camera size={17}/> Text photo</span><span className="result-counter">{camera ? "Camera live" : "OCR + translation"}</span></div><div className="text-image-area" onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); void upload(event.dataTransfer.files[0]); }}><video ref={video} autoPlay playsInline muted style={{ display: camera ? "block" : "none" }}/>{!camera && image && <img src={image} alt="Text photo selected for scanning"/>}{!camera && !image && <div className="text-photo-empty"><ScanText size={45}/><h3>Bring the words into view</h3><p>Choose a clear photo with readable text.<br/>You can crop the area before scanning.</p></div>}{busy && <div className="scan-overlay"><LoaderCircle size={28} className="spin"/><strong>Reading and translating…</strong><button className="upload-button" onClick={() => { canceled.current = true; abort.current?.abort(); }}>Cancel scan</button></div>}</div><div className="feature-actions"><button className="upload-button" disabled={busy || starting} onClick={() => file.current?.click()}><Upload size={15}/> Upload</button>{camera ? <><button className="primary-button" onClick={capture}><Camera size={16}/> Take photo</button><button className="icon-button" onClick={stop} aria-label="Stop text camera"><X size={16}/></button></> : <button className="upload-button" disabled={busy || starting} onClick={() => void open()}><Camera size={15}/>{starting ? "Opening…" : "Camera"}</button>}{image && !camera && <button className="upload-button" disabled={busy} onClick={() => setFocus(true)}><Focus size={15}/> Crop text</button>}</div><input ref={file} type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={event => { void upload(event.target.files?.[0]); event.target.value = ""; }}/><div className="text-submit"><button className="primary-button" disabled={!image || busy || camera || starting} onClick={() => void scan()}>{busy ? <LoaderCircle size={17} className="spin"/> : <Languages size={17}/>} Scan & translate</button>{image && !camera && <button className="upload-button" disabled={busy || starting} onClick={() => { setImage(""); setResult(null); setError(""); setMessage(""); }}>Clear photo</button>}<p>Selected photos are sent to Google Gemini. Each scan uses API quota.</p></div>{error && <div className="error-message" role="alert">{error}</div>}</section><section className="results-panel"><div className="panel-heading"><span><Languages size={18}/> Text & translations</span></div><div className="text-results" aria-live="polite">{result ? <TextResultView result={result} onCopy={text => void copy(text)}/> : <div className="text-result-empty"><Languages size={35}/><h3>Your words, in three languages</h3><p>Upload or capture a photo, then choose Scan & translate.</p></div>}</div>{message && <p className="clipboard-status" role="status">{message}</p>}</section></div>{focus && <FocusPicker source={image} onClose={() => setFocus(false)} onConfirm={cropped => { setImage(cropped); setResult(null); setFocus(false); }}/>}</section>;
}
