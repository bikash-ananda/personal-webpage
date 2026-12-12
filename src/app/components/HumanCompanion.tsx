"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Mic, MicOff, Send, Volume2, VolumeX, Sparkles, ShieldCheck, Radio } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
type CompanionState = "idle" | "listening" | "thinking" | "speaking";

type SpeechRecognitionResultEvent = Event & { results: { [index: number]: { [index: number]: { transcript: string } } } };
type SpeechRecognitionLike = {
  continuous: boolean; interimResults: boolean; lang: string;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: (() => void) | null; onend: (() => void) | null;
  start: () => void; stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

function Face({ state }: { state: CompanionState }) {
  return <div className={`companion-face companion-${state}`} aria-label={`Assistant is ${state}`}>
    <div className="companion-aura" />
    <div className="companion-head">
      <div className="companion-brow brow-left" /><div className="companion-brow brow-right" />
      <div className="companion-eyes"><span className="companion-eye"><i /></span><span className="companion-eye"><i /></span></div>
      <div className="companion-cheeks"><i /><i /></div>
      <div className="companion-mouth"><i /></div>
    </div>
    <div className="companion-orbit orbit-a" /><div className="companion-orbit orbit-b" />
  </div>;
}

export default function HumanCompanion({ readOnlyPreview = false }: { readOnlyPreview?: boolean }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [state, setState] = useState<CompanionState>("idle");
  const [cameraOn, setCameraOn] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [listeningSupported, setListeningSupported] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = window as SpeechWindow;
    setListeningSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => {
      recognitionRef.current?.stop();
      streamRef.current?.getTracks().forEach(track => track.stop());
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function toggleCamera() {
    setError(""); setNotice("");
    if (cameraOn) {
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCameraOn(false); setNotice("Camera is off. No video is being shared."); return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setCameraOn(true); setNotice("Camera preview is local to this device; frames are not sent to the AI.");
    } catch {
      setError("Camera permission was not granted or no camera is available.");
    }
  }

  function speak(text: string) {
    if (!voiceOn || !("speechSynthesis" in window)) { setState("idle"); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = /[\u0900-\u097F]/.test(text) ? "ne-NP" : "en-US";
    utterance.rate = 1; utterance.pitch = 1.04;
    utterance.onstart = () => setState("speaking");
    utterance.onend = () => setState("idle");
    utterance.onerror = () => setState("idle");
    window.speechSynthesis.speak(utterance);
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || readOnlyPreview) return;
    const next: Message[] = [...messages, { role: "user", content: clean }];
    setMessages(next); setDraft(""); setError(""); setNotice(""); setState("thinking");
    try {
      const response = await fetch("/api/ai/conversation", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-16) }),
      });
      const data = await response.json() as { reply?: string; error?: string; provider?: string; model?: string };
      if (!response.ok || !data.reply) throw new Error(data.error || "The assistant could not respond.");
      const reply = data.reply;
      setMessages(current => [...current, { role: "assistant", content: reply }]);
      setNotice(`Connected through ${data.provider || "configured AI"} · ${data.model || "model"}`);
      speak(reply);
    } catch (err) {
      setState("idle"); setError(err instanceof Error ? err.message : "Conversation failed.");
    }
  }

  function toggleMic() {
    if (state === "listening") { recognitionRef.current?.stop(); setState("idle"); return; }
    // Let the owner interrupt spoken output and take the floor immediately.
    if (state === "speaking") window.speechSynthesis?.cancel();
    const w = window as SpeechWindow;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) { setError("Speech recognition is not supported in this browser. You can still type and hear replies."); return; }
    const recognition = new Recognition();
    recognition.lang = "ne-NP"; recognition.continuous = false; recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || "";
      if (transcript) void sendMessage(transcript);
    };
    recognition.onerror = () => { setState("idle"); setError("Microphone recognition stopped. Check browser microphone permission."); };
    recognition.onend = () => { setState(current => current === "listening" ? "idle" : current); };
    recognitionRef.current = recognition;
    try { recognition.start(); setState("listening"); setError(""); }
    catch { setState("idle"); setError("Could not start microphone. Check browser permission."); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); void sendMessage(draft);
  }

  return <section className="human-companion">
    <div className="companion-topline"><div><span className="companion-live-dot" /> HUMAN INTERACTION / LIVE COMPANION</div><span className="companion-mode">BETA EXPERIENCE</span></div>
    <div className="companion-stage">
      <div className="companion-visual">
        <Face state={state} />
        <div className="companion-name">NOVA <span>PERSONAL AI</span></div>
        <div className="companion-status"><span />{state === "idle" ? "READY TO TALK" : state.toUpperCase()}</div>
        <div className="companion-video-wrap" data-active={cameraOn}>
          <video ref={videoRef} muted playsInline aria-label="Local camera preview" />
          {!cameraOn && <div><Camera size={18}/><span>Camera preview off</span></div>}
          {cameraOn && <span className="camera-local-tag"><ShieldCheck size={11}/> LOCAL ONLY</span>}
        </div>
      </div>
      <div className="companion-conversation">
        <div className="companion-conversation-head"><div><strong>Conversation</strong><span>Talk naturally or type a message</span></div><span className="companion-encrypted"><ShieldCheck size={13}/> OWNER SESSION</span></div>
        <div className="companion-messages" ref={messagesRef} aria-live="polite">
          {messages.length === 0 && <div className="companion-empty"><Sparkles size={19}/><strong>Namaste. I’m here.</strong><p>Ask me about your projects, robotics, research or what we should work on next.</p><div className="companion-prompts"><button type="button" onClick={() => void sendMessage("हाम्रो Personal AI OS को अहिलेको अवस्था र अर्को काम के हो?")}>हाम्रो प्रोजेक्टको अवस्था</button><button type="button" onClick={() => void sendMessage("Explain how we can build a real-time expressive AI robot.")}>AI robot architecture</button></div></div>}
          {messages.map((message, index) => <div className={`companion-message ${message.role}`} key={index}><span>{message.role === "user" ? "YOU" : "NOVA"}</span><p>{message.content}</p></div>)}
          {state === "thinking" && <div className="companion-thinking"><i/><i/><i/> Thinking…</div>}
        </div>
        {notice && <div className="companion-notice">{notice}</div>}
        {error && <div className="companion-error" role="alert">{error}</div>}
        {readOnlyPreview && <div className="companion-preview-lock"><ShieldCheck size={14}/> Sign in as owner to use live AI conversation.</div>}
        <form className="companion-compose" onSubmit={submit}>
          <input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Talk to your personal assistant…" maxLength={2000} disabled={readOnlyPreview || state === "thinking"} aria-label="Message your assistant"/>
          <button type="submit" aria-label="Send message" disabled={readOnlyPreview || !draft.trim() || state === "thinking"}><Send size={16}/></button>
        </form>
        <div className="companion-controls">
          <button type="button" onClick={toggleMic} disabled={readOnlyPreview || !listeningSupported} className={state === "listening" ? "selected" : ""}><Mic size={15}/>{state === "listening" ? "Listening" : state === "speaking" ? "Interrupt & speak" : "Speak"}</button>
          <button type="button" onClick={() => void toggleCamera()}><Camera size={15}/>{cameraOn ? "Stop camera" : "Camera"}</button>
          <button type="button" onClick={() => { setVoiceOn(value => !value); if (voiceOn) window.speechSynthesis?.cancel(); }}><Volume2 size={15}/>{voiceOn ? "Voice on" : "Voice off"}</button>
        </div>
      </div>
    </div>
    <div className="companion-capabilities"><span><Radio size={13}/> REAL AI RESPONSE</span><span><MicOff size={13}/> PUSH-TO-TALK</span><span><CameraOff size={13}/> CAMERA OFF BY DEFAULT</span><span><VolumeX size={13}/> VOICE CONTROL</span></div>
    <p className="companion-disclaimer">This first integration uses the existing Personal AI model gateway, browser speech recognition and speech synthesis. Camera preview stays on-device; facial identity recognition, live visual understanding and full-duplex interruption are not enabled yet.</p>
  </section>;
}
