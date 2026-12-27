"use client";
import { useState } from "react";
import { Copy } from "lucide-react";
import type { z } from "zod";
import type { textScanSchema } from "@/lib/gemini-recognition";
import { SpeakButton } from "./speak-button";

const tabs = [
  { key: "originalText", title: "Original", lang: undefined },
  { key: "english", title: "English", lang: "en" },
  { key: "sinhala", title: "සිංහල", lang: "si" },
  { key: "tamil", title: "தமிழ்", lang: "ta" },
] as const;

export function TextResultView({ result, onCopy }: { result: z.infer<typeof textScanSchema>; onCopy: (text: string) => void }) {
  const [selected, setSelected] = useState(0);
  const active = tabs[selected], text = result[active.key];
  return <>
    {!result.originalText && <p>No readable text found. Try better lighting or crop a smaller area.</p>}
    <div className="result-language-tabs" role="tablist" aria-label="Text language">{tabs.map((tab, index) => <button key={tab.key} id={`text-tab-${index}`} role="tab" aria-selected={selected === index} aria-controls="selected-text-panel" tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={event => { let next = index; if (event.key === "ArrowRight") next = (index + 1) % tabs.length; else if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length; else if (event.key === "Home") next = 0; else if (event.key === "End") next = tabs.length - 1; else return; event.preventDefault(); setSelected(next); document.getElementById(`text-tab-${next}`)?.focus(); }} lang={tab.lang}>{tab.title}</button>)}</div>
    <article className="text-block selected-text" id="selected-text-panel" role="tabpanel" aria-labelledby={`text-tab-${selected}`} tabIndex={0}><header><h3 lang={active.lang}>{active.title}</h3>{selected === 0 && <span>{result.detectedLanguage}</span>}<button className="copy-text-button" disabled={!text} onClick={() => onCopy(text)}><Copy size={15}/> Copy text</button>{text && active.lang && <SpeakButton text={text} lang={active.lang}/>}</header><p lang={active.lang}>{text || "No text available"}</p></article>
    {result.note && <p className="result-note">{result.note}</p>}
    <p className="result-note">Check important text against the photo. Recognition and translations can be mistaken.</p>
  </>;
}
