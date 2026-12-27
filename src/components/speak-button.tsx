"use client";
import { useEffect, useState } from "react";
import { Volume2, Square } from "lucide-react";

export function SpeakButton({ text, lang }: { text: string; lang: "en" | "si" | "ta" }) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    setSupported(true);
    const update = () => setVoice(window.speechSynthesis.getVoices().find(item => item.lang.toLowerCase().split("-")[0] === lang));
    update(); window.speechSynthesis.addEventListener("voiceschanged", update);
    return () => { window.speechSynthesis.removeEventListener("voiceschanged", update); window.speechSynthesis.cancel(); };
  }, [lang]);
  function speak() {
    if (!supported || !voice) { setMessage(`A ${lang === "si" ? "Sinhala" : lang === "ta" ? "Tamil" : "English"} voice is unavailable. Add a matching speech voice in your device's language settings, then reopen this page.`); return; }
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    window.speechSynthesis.cancel(); setMessage("");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice; utterance.lang = voice.lang; utterance.rate = 0.9;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = event => { setSpeaking(false); if (event.error !== "interrupted" && event.error !== "canceled") setMessage("Could not play this voice. Try again."); };
    window.speechSynthesis.speak(utterance);
  }
  const unavailable = !supported || !voice;
  return <span className="speech-control"><button type="button" className={`speak-button ${unavailable ? "voice-unavailable" : ""}`} onClick={speak} aria-label={`${speaking ? "Stop" : "Read"} ${lang} text`} title={unavailable ? "No matching voice installed" : "Read aloud"}>{speaking ? <Square size={15}/> : <Volume2 size={17}/>}<span>{unavailable ? "No voice" : speaking ? "Stop" : "Listen"}</span></button>{message && <span className="speech-message" role="status">{message}</span>}</span>;
}
