"use client";

import { useEffect, useMemo, useRef, useState } from "react";

interface Props {
  onCommand: (text: string) => string | void;
  history?: string[];
}

export default function VoiceAgent({ onCommand, history = [] }: Props) {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const recognitionRef = useRef<any>(null);

  const canRecognize = useMemo(() => {
    return typeof window !== "undefined" && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  }, []);

  useEffect(() => {
    if (!canRecognize) return;
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recog = new SR();
    recog.lang = "en-IN";
    recog.continuous = true;
    recog.interimResults = true;

    recog.onresult = (event: any) => {
      let finalText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalText += res[0].transcript;
        } else {
          setTranscript(res[0].transcript);
        }
      }
      if (finalText.trim()) {
        setTranscript("");
        const out = onCommand(finalText.trim());
        if (out) {
          speak(out);
          setResponse(out);
        }
      }
    };
    recog.onend = () => setListening(false);
    recognitionRef.current = recog;

    return () => {
      try { recog.abort(); } catch {}
      recognitionRef.current = null;
    };
  }, [canRecognize, onCommand]);

  function toggle() {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    setResponse("");
    recognitionRef.current.start();
    setListening(true);
  }

  function speak(text: string) {
    if (typeof window === "undefined") return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-IN";
    utter.rate = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }

  return (
    <div className="grid" style={{ gap: 12 }}>
      <div className="grid two">
        <div className="card">
          <div className="flex" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="label">Microphone</div>
              <div>{canRecognize ? (listening ? "Listening?" : "Idle") : "Unavailable in this browser"}</div>
            </div>
            <button className="button" onClick={toggle} disabled={!canRecognize}>
              {listening ? "Stop" : "Start"}
            </button>
          </div>
          {transcript && (
            <div className="small" style={{ marginTop: 8 }}>Heard: {transcript}</div>
          )}
        </div>
        <div className="card">
          <div className="label">Assistant Reply</div>
          <div>{response || <span className="small">Say things like: "Create task to list new kurtis", "Open catalog"</span>}</div>
        </div>
      </div>

      <div className="card">
        <div className="label">Recent Captured Commands</div>
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          {history.map((h, i) => (
            <li key={i} className="small">{h}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
