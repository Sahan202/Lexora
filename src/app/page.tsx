"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, Camera, Check, ChevronRight, Clock3, Focus, Globe2, ImagePlus, Layers3, LoaderCircle, ScanLine, ShieldCheck, Sparkles, SwitchCamera, Upload, X } from "lucide-react";
import { recognitionSchema, type Scan } from "@/lib/recognition";
import { SpeakButton } from "@/components/speak-button";
import { FocusPicker } from "@/components/focus-picker";
import { TextScanner } from "@/components/text-scanner";
import { ScanText, BookOpen, ChevronDown } from "lucide-react";

export default function Home() {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const pending = useRef(false);
  const scanAbort = useRef<AbortController | null>(null);
  const resultsPanel = useRef<HTMLElement>(null);
  const mounted = useRef(true);
  const cameraRequest = useRef(0);
  const [camera, setCamera] = useState(false);
  const [starting, setStarting] = useState(false);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [image, setImage] = useState("");
  const [sourceImage, setSourceImage] = useState("");
  const [focusOpen, setFocusOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [scanStatus, setScanStatus] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Scan | null>(null);
  const [history, setHistory] = useState<Scan[]>([]);
  const [tab, setTab] = useState("Discover");
  const [help, setHelp] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; cameraRequest.current++; stream.current?.getTracks().forEach(track => track.stop()); scanAbort.current?.abort(); };
  }, []);

  useEffect(() => {
    if (tab !== "Discover") {
      cameraRequest.current++;
      setStarting(false);
      scanAbort.current?.abort();
      stream.current?.getTracks().forEach(track => track.stop());
      stream.current = null;
      setCamera(false);
    }
  }, [tab]);

  function stopCamera() {
    cameraRequest.current++;
    setStarting(false);
    stream.current?.getTracks().forEach(track => track.stop());
    stream.current = null;
    setCamera(false);
  }

  async function startCamera(direction = facing) {
    if (starting) return;
    setError("");
    stopCamera();
    setStarting(true);
    const request = cameraRequest.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera access requires HTTPS or localhost and a supported browser.");
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: direction }, width: { ideal: 1280 } }, audio: false });
      if (!mounted.current || request !== cameraRequest.current) { media.getTracks().forEach(track => track.stop()); return; }
      stream.current = media;
      setCamera(true); setImage(""); setSourceImage(""); setResult(null);
      if (video.current) { video.current.srcObject = media; await video.current.play(); }
    } catch (cause) {
      if (!mounted.current || request !== cameraRequest.current) return;
      stopCamera();
      setError(cause instanceof DOMException && cause.name === "NotAllowedError" ? "Camera permission was denied. Allow camera access in your browser, or upload a photo." : cause instanceof DOMException && cause.name === "NotFoundError" ? "No camera was found. You can upload a photo instead." : cause instanceof Error ? cause.message : "Unable to open your camera.");
    } finally { if (mounted.current && request === cameraRequest.current) setStarting(false); }
  }

  async function identify(source: string) {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError(""); setResult(null); setImage(source);
    setSourceImage(source);
    const controller = new AbortController(); scanAbort.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 55_000);
    try {
      const { recognizeWithGemini } = await import("@/lib/gemini-client");
      const data = await recognizeWithGemini(source, setScanStatus, controller.signal);
      const parsed = recognitionSchema.parse(data);
      const scan = { ...parsed, id: crypto.randomUUID(), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), image: data.focusedImage, sourceImage: source };
      setImage(data.focusedImage);
      setResult(scan); setHistory(previous => [scan, ...previous].slice(0, 12));
      if (window.matchMedia("(max-width: 700px)").matches) requestAnimationFrame(() => resultsPanel.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
    } catch (cause) { if (mounted.current) setError(controller.signal.aborted ? "Scan stopped. Your photo is ready if you want to try again." : cause instanceof Error ? cause.message : "Something went wrong. Please try again."); }
    finally { clearTimeout(timeout); pending.current = false; if (mounted.current) setBusy(false); }
  }

  function preparePhoto(source: string) {
    stopCamera(); setImage(source); setSourceImage(source); setResult(null); setError("");
  }

  function capture() {
    if (!video.current?.videoWidth) { setError("Wait for the camera to become ready."); return; }
    const canvas = document.createElement("canvas");
    const ratio = Math.min(1, 1280 / video.current.videoWidth);
    canvas.width = video.current.videoWidth * ratio; canvas.height = video.current.videoHeight * ratio;
    canvas.getContext("2d")?.drawImage(video.current, 0, 0, canvas.width, canvas.height);
    const frame = canvas.toDataURL("image/jpeg", 0.82);
    preparePhoto(frame);
  }

  async function upload(file?: File) {
    if (!file || pending.current) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Choose a JPEG, PNG, or WebP photo."); return; }
    if (file.size > 15 * 1024 * 1024) { setError("Please choose an image smaller than 15 MB."); return; }
    const url = URL.createObjectURL(file);
    try {
      const photo = new Image(); photo.src = url; await photo.decode();
      const ratio = Math.min(1, 1280 / Math.max(photo.width, photo.height));
      const canvas = document.createElement("canvas"); canvas.width = Math.round(photo.width * ratio); canvas.height = Math.round(photo.height * ratio);
      canvas.getContext("2d")?.drawImage(photo, 0, 0, canvas.width, canvas.height);
      preparePhoto(canvas.toDataURL("image/jpeg", 0.82));
    } catch { setError("This photo could not be opened. Please choose another image."); }
    finally { URL.revokeObjectURL(url); }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Lexora home"><span className="brand-icon"><Focus size={25}/></span>Lexora<span className="brand-dot">.</span></a>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <nav>{[{ name: "Discover", icon: ScanLine }, { name: "Text scan", icon: ScanText }, { name: "Scan history", icon: Clock3 }].map(({ name, icon: Icon }) => <button key={name} aria-label={name} aria-current={tab === name ? "page" : undefined} title={name} className={`nav-item ${tab === name ? "active" : ""}`} onClick={() => setTab(name)}><Icon size={19}/>{name}{name === "Scan history" && <span className="count">{history.length}</span>}</button>)}</nav>
        <div className="sidebar-note"><span className="little-spark"><Sparkles size={19}/></span><h3>Made for everyday things.</h3><p>One camera. Three languages.<br/>A new way to see things.</p><span className="language-mini">EN <span>•</span> සිං <span>•</span> த</span></div>
        <button className="help-link" onClick={() => setHelp(true)}><span className="help-circle">?</span> How Lexora works <ChevronRight size={15}/></button>
        <div className="sidebar-bottom"><span className="status-dot"/> Made for curious minds <span>↗</span></div>
      </aside>

      <div className="main-shell">
        <header className="topbar"><div className="breadcrumb">Workspace <ChevronRight size={14}/><span>{tab}</span></div><div className="top-right"><span className="language-tag"><Globe2 size={15}/> Three languages. One world.</span><span className="avatar">L</span></div></header>
        <main>
          <section className="page-heading"><div><div className="eyebrow"><span/> YOUR OBJECT WORKSPACE</div><h1>{tab === "Discover" ? <>See it. <em>Name it.</em></> : tab === "Text scan" ? <>Read it. <em>Translate it.</em></> : <>Your <em>scan history.</em></>}</h1><p>{tab === "Discover" ? "Everyday objects, understood in your language." : tab === "Text scan" ? "Labels, pages, and signs in a language you understand." : "Revisit the things you discovered during this session."}</p><div className="hero-detail"><Focus size={14}/><span>One object in focus</span><span className="hero-detail-dot"/><Globe2 size={14}/><span>Three ways to understand</span></div></div><div className="heading-stamp"><span className="language-emblem"><Globe2 size={23}/></span><div><span className="stamp-label">SPEAK YOUR LANGUAGE</span><span className="stamp-languages"><span lang="en">English</span><span lang="si">සිංහල</span><span lang="ta">தமிழ்</span></span></div></div></section>

          {tab === "Discover" ? <>
            <div className="discovery-grid">
              <section className="camera-panel">
                <div className="panel-heading"><span><span className="panel-icon"><Camera size={18}/></span> Camera studio</span><span className={`camera-status ${camera ? "on" : ""}`}><span/>{camera ? "Live camera" : "Ready to capture"}</span></div>
                <div className={`viewfinder ${camera || image ? "has-media" : ""}`} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); void upload(event.dataTransfer.files[0]); }}>
                  <video ref={video} autoPlay playsInline muted className={camera ? "camera-video visible" : "camera-video"}/>
                  {image && !camera && <img className="captured-image" src={image} alt="Recognized object. Use Choose object to select another region." onClick={() => { if (!busy) setFocusOpen(true); }}/>}
                  <span className="frame-corner tl"/><span className="frame-corner tr"/><span className="frame-corner bl"/><span className="frame-corner br"/>
                  {!camera && !image && <div className="camera-placeholder"><div className="lens-orbit"><div className="lens-circle"><ScanLine size={39} strokeWidth={1.35}/></div><span className="orbit-spark"><Sparkles size={14}/></span></div><h2>What are you holding?</h2><p>Place one object in the center.<br/>We will keep the background out of focus.</p><button className="primary-button" onClick={() => void startCamera()} disabled={starting}>{starting ? <LoaderCircle size={17} className="spin"/> : <Camera size={17}/>} {starting ? "Opening camera…" : "Enable camera"}<ArrowRight size={16}/></button><span className="permission-note"><ShieldCheck size={12}/> Your camera only starts with your permission</span></div>}
                  {busy && <div className="scan-overlay"><LoaderCircle className="spin" size={32}/><strong>Getting a closer look</strong><span>{scanStatus || "Preparing recognition…"}</span><button className="upload-button" onClick={() => scanAbort.current?.abort()}>Cancel scan</button></div>}
                  {camera && <div className="live-focus-mask" aria-hidden="true"><span className="focus-blur-top"/><span className="focus-blur-bottom"/><span className="focus-blur-left"/><span className="focus-blur-right"/><span className="live-focus-window"/></div>}{camera && <div className="live-hint">Hold only your object in the center</div>}
                  <div className="viewfinder-label"><span/> LEXORA VISION <span className="viewfinder-right">{camera ? "LIVE" : "READY WHEN YOU ARE"}</span></div>
                </div>
                <div className="camera-toolbar"><button className="upload-button" onClick={() => fileInput.current?.click()} disabled={busy || starting}><Upload size={16}/> Upload image</button><div className="camera-actions">{sourceImage && !camera && <button className="upload-button" disabled={busy} onClick={() => setFocusOpen(true)}><Focus size={16}/> Choose object</button>}{camera ? <><button className="icon-button" aria-label="Switch camera" disabled={starting} onClick={() => { const next = facing === "environment" ? "user" : "environment"; setFacing(next); void startCamera(next); }}><SwitchCamera size={19}/></button><button className="capture-button" onClick={capture} disabled={busy}><span/> Take photo</button><button className="icon-button" onClick={stopCamera} aria-label="Stop camera"><X size={18}/></button></> : image && <button className="upload-button" disabled={busy || starting} onClick={() => void startCamera()}><Camera size={16}/> Open camera</button>}</div></div>
                {sourceImage && !camera && <div className="scan-next-step"><div><strong>{result ? "Want another look?" : "Your photo is ready"}</strong><p>{result ? "Choose another object, or start with a new photo." : "Choose the object if needed, then scan. Your photo is sent only when you scan."}</p></div><div className="feature-actions"><button className="primary-button" disabled={busy || starting} onClick={() => void identify(sourceImage)}>{busy ? <LoaderCircle className="spin" size={17}/> : <ScanLine size={17}/>}{busy ? "Scanning…" : result ? "Scan again" : "Scan this object"}</button><button className="upload-button" disabled={busy} onClick={() => { setImage(""); setSourceImage(""); setResult(null); setError(""); }}>Clear photo</button></div></div>}
                <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={event => { void upload(event.target.files?.[0]); event.target.value = ""; }}/>
                {error && <div className="error-message" role="alert">{error}</div>}
                <div className="camera-caption"><ShieldCheck size={14}/> Gemini recognition. Captured photos are sent to Google. People are excluded from results.</div>
              </section>

              <section ref={resultsPanel} className="results-panel" aria-live="polite"><div className="panel-heading"><span><span className="panel-icon"><Layers3 size={18}/></span> Recognition</span><span className="result-counter">{busy ? "Analyzing" : result?.objects.length ? "Object identified" : "Awaiting scan"}</span></div>
                {result ? <div className="results-content">{result.objects.length === 0 && <p>Could not identify this object confidently. Try an upright, closer view with less glare.</p>}{result.objects.map((object, index) => <article className="object-card" key={index}><div className="object-top"><span>{object.category}</span><span className="certainty">{object.certainty} certainty</span></div><h2>{object.english}</h2><div className="translation"><span>EN</span><strong lang="en">{object.english}</strong><SpeakButton text={object.english} lang="en"/></div><div className="translation"><span>සිං</span><strong lang="si">{object.sinhala}</strong><SpeakButton text={object.sinhala} lang="si"/></div><div className="translation"><span>த</span><strong lang="ta">{object.tamil}</strong><SpeakButton text={object.tamil} lang="ta"/></div><p>{object.description}</p>{object.details && <details className="object-details"><summary><BookOpen size={19} aria-hidden="true"/><span className="details-toggle-copy"><strong className="details-label-closed">View details &amp; uses</strong><strong className="details-label-open">Hide details</strong><small className="details-hint-closed">Tap to learn what it is and how it is used</small><small className="details-hint-open">Tap to close this section</small></span><ChevronDown className="details-chevron" size={19} aria-hidden="true"/></summary><div><h4>English</h4><p lang="en">{object.details.english}</p><h4>සිංහල</h4><p lang="si">{object.details.sinhala}</p><h4>தமிழ்</h4><p lang="ta">{object.details.tamil}</p></div></details>}</article>)}{result.note && <p className="result-note">{result.note}</p>}</div> : <div className="results-empty"><div className="empty-icon"><Focus size={29} strokeWidth={1.3}/><span><Sparkles size={12}/></span></div><h3>{busy ? "Connecting the dots…" : "Your result goes here"}</h3><p>{busy ? "Your results will appear here shortly." : "Capture an object to see its name in English, Sinhala, and Tamil."}</p><div className="empty-translations"><span>English</span><span>සිංහල</span><span>தமிழ்</span></div><div className="translation-preview" aria-hidden="true"><div><span>EN</span><i/></div><div><span>සිං</span><i/></div><div><span>த</span><i/></div></div><span className="empty-tip"><span className="status-dot"/> A clearer view makes a better discovery</span></div>}
                <div className="results-footer"><Sparkles size={13}/> Analyzed with Gemini. Results can be mistaken.</div>
              </section>
            </div>

            <section className="steps-section"><div className="section-label">HOW TO SCAN</div><div className="steps"><div className="step"><span className="step-icon"><Camera size={21}/></span><div><h3><span>01</span> Point your camera</h3><p>Take or upload a clear photo.</p></div></div><ChevronRight className="step-arrow" size={19}/><div className="step"><span className="step-icon"><Sparkles size={21}/></span><div><h3><span>02</span> Choose & scan</h3><p>Preview your photo, then choose Scan.</p></div></div><ChevronRight className="step-arrow" size={19}/><div className="step"><span className="step-icon"><Globe2 size={21}/></span><div><h3><span>03</span> Learn in your language</h3><p>English, සිංහල, தமிழ். All together.</p></div></div></div></section>
            <section className="recent-section"><div className="recent-title"><h2>Recent discoveries <span>{history.length}</span></h2><button onClick={() => setTab("Scan history")}>View history <ArrowRight size={14}/></button></div>{history.length ? <div className="recent-grid">{history.slice(0, 3).map(scan => <button className="history-card" key={scan.id} onClick={() => { stopCamera(); setResult(scan); setImage(scan.image); setSourceImage(scan.sourceImage || scan.image); }}><img src={scan.image} alt="Previous scan"/><div><strong>{scan.objects[0]?.english || "No objects found"}</strong><span>{scan.time} · {scan.objects.length} objects</span></div><ArrowRight size={16}/></button>)}</div> : <div className="recent-empty"><span><Clock3 size={17}/> No scans yet. Your recent results will appear here.</span><span>Start with something nearby <ArrowDown size={14}/></span></div>}</section>
          </> : tab === "Text scan" ? <TextScanner/> : <section className="history-section"><div className="recent-title"><h2>Session history <span>{history.length}</span></h2>{history.length > 0 && <button onClick={() => { setHistory([]); setResult(null); setImage(""); setSourceImage(""); }}>Clear history <X size={14}/></button>}</div><p className="history-note">Stored in memory for this visit only. Refreshing the page clears your scans.</p>{history.length ? <div className="recent-grid">{history.map(scan => <button className="history-card" key={scan.id} onClick={() => { stopCamera(); setResult(scan); setImage(scan.image); setSourceImage(scan.sourceImage || scan.image); setTab("Discover"); }}><img src={scan.image} alt="Previous scan"/><div><strong>{scan.objects[0]?.english || "No objects found"}</strong><span>{scan.time} · {scan.objects.length} objects</span></div><ArrowRight size={16}/></button>)}</div> : <div className="history-empty"><ImagePlus size={35}/><h2>A fresh start</h2><p>Capture or upload your first object to start your history.</p><button className="primary-button" onClick={() => setTab("Discover")}>Make a discovery <ArrowRight size={16}/></button></div>}</section>}
          <footer><span>Lexora / Visual recognition & text</span><span><span className="status-dot"/> See. Read. Understand.</span></footer>
        </main>
      </div>
      {focusOpen && sourceImage && <FocusPicker source={sourceImage} onClose={() => setFocusOpen(false)} onConfirm={cropped => { setFocusOpen(false); preparePhoto(cropped); }}/>}
      {help && <div className="modal-backdrop" onClick={() => setHelp(false)}><section className="help-modal" role="dialog" aria-modal="true" aria-labelledby="help-title" onClick={event => event.stopPropagation()}><button autoFocus className="modal-close icon-button" onClick={() => setHelp(false)} aria-label="Close help"><X size={20}/></button><span className="brand-icon"><Focus size={25}/></span><h2 id="help-title">A new way to see everyday things.</h2><p>Take or upload a photo, review it, and optionally choose an object. Then select Scan this object. Selecting a crop does not scan it until you confirm with the Scan button.</p><p>Lexora sends your captured or uploaded photo to Google Gemini to identify the main object and show its name in English, Sinhala, and Tamil. A Gemini API key and available quota are required. Usage may incur charges depending on your Google account and plan.</p><p>Results can be mistaken. Lexora excludes people from the results and focuses on the object being shown. Brands and exact phone models are only named when visible evidence supports them. The full selected photo, including any background people, is sent to Google. Box-based blur is applied locally after recognition; hands inside the box may remain visible.</p><p>Your scan history stays in this page's memory and disappears on refresh. Camera access needs localhost or HTTPS.</p><button className="primary-button" onClick={() => setHelp(false)}><Check size={17}/> Got it, let's discover</button></section></div>}
    </div>
  );
}
