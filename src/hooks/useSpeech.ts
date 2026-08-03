import { useCallback, useEffect, useRef, useState } from "react";
import type { VoiceLang } from "@/types";

type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: unknown) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
};

function getRecognitionCtor(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w["SpeechRecognition"] ?? w["webkitSpeechRecognition"]) as (new () => Recognition) | null;
}

interface Options {
  lang: VoiceLang;
  onTranscript: (text: string) => void;
  onError: (message: string) => void;
}

/** Wraps the Web Speech API with graceful fallbacks and friendly errors. */
export function useSpeechRecognition({ lang, onTranscript, onError }: Options) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const ref = useRef<Recognition | null>(null);

  useEffect(() => {
    setSupported(Boolean(getRecognitionCtor()));
  }, []);

  const stop = useCallback(() => {
    ref.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      onError("Voice input isn't supported in this browser. Try Chrome or Edge.");
      return;
    }
    try {
      const recognition = new Ctor();
      ref.current = recognition;
      recognition.lang = lang;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (event: unknown) => {
        const results = (event as { results: { 0: { 0: { transcript: string } } } }).results;
        const transcript = results?.[0]?.[0]?.transcript ?? "";
        if (transcript) onTranscript(transcript);
      };
      recognition.onerror = (event: unknown) => {
        const code = (event as { error?: string }).error;
        onError(
          code === "not-allowed" || code === "service-not-allowed"
            ? "Microphone permission denied. Enable it in your browser settings."
            : "Unable to recognize speech. Please try again.",
        );
        setListening(false);
      };
      recognition.onend = () => setListening(false);
      recognition.start();
      setListening(true);
    } catch {
      onError("Could not start the microphone. Please try again.");
      setListening(false);
    }
  }, [lang, onTranscript, onError]);

  useEffect(() => () => ref.current?.stop(), []);

  return { listening, supported, start, stop };
}

/** Reads a result aloud in the selected language. */
export function speak(text: string, lang: VoiceLang) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.98;
    window.speechSynthesis.speak(utterance);
  } catch {
    /* speech output is a nice-to-have; never break the app */
  }
}

const ANSWER_PREFIX: Record<VoiceLang, string> = {
  "en-IN": "The answer is",
  "hi-IN": "उत्तर है",
  "te-IN": "సమాధానం",
};

export function speakAnswer(result: string, lang: VoiceLang) {
  speak(`${ANSWER_PREFIX[lang]} ${result}`, lang);
}
