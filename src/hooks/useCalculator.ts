import { useCallback, useEffect, useMemo, useState } from "react";
import { compute, formatNumber, MathError, normalize } from "@/lib/math/parser";
import { explain, type Explanation } from "@/lib/math/explain";
import { useSettings } from "@/context/SettingsContext";
import { useHistory } from "@/context/HistoryContext";
import { speakAnswer } from "@/hooks/useSpeech";

interface Options {
  source?: "keypad" | "voice";
  bindKeyboard?: boolean;
}

/** Shared calculator state machine used by the keypad and voice screens. */
export function useCalculator({ source = "keypad", bindKeyboard = false }: Options = {}) {
  const { settings } = useSettings();
  const { add } = useHistory();
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [explanation, setExplanation] = useState<Explanation | null>(null);

  const insert = useCallback((token: string) => {
    setError("");
    setExpression((prev) => prev + token);
  }, []);

  const clear = useCallback(() => {
    setExpression("");
    setResult("");
    setError("");
    setExplanation(null);
  }, []);

  const backspace = useCallback(() => {
    setError("");
    setExpression((prev) => prev.slice(0, -1));
  }, []);

  const toggleSign = useCallback(() => {
    setExpression((prev) => (prev.startsWith("-") ? prev.slice(1) : `-${prev}`));
  }, []);

  const evaluateNow = useCallback(() => {
    if (!expression.trim()) {
      setError("Please enter a valid expression.");
      return;
    }
    try {
      const value = compute(expression, settings.angleMode);
      const formatted = formatNumber(value);
      setResult(formatted);
      setError("");
      try {
        setExplanation(explain(expression, settings.angleMode));
      } catch {
        setExplanation(null);
      }
      add({ expression: normalize(expression), result: formatted, source });
      if (settings.voiceOutput) speakAnswer(formatted, settings.voiceLang);
    } catch (err) {
      setResult("");
      setExplanation(null);
      setError(err instanceof MathError ? err.message : "Please enter a valid expression.");
    }
  }, [expression, settings.angleMode, settings.voiceOutput, settings.voiceLang, add, source]);

  const useResult = useCallback(() => {
    if (result) {
      setExpression(result);
      setResult("");
      setExplanation(null);
    }
  }, [result]);

  const preview = useMemo(() => {
    if (!expression.trim()) return "";
    try {
      return formatNumber(compute(expression, settings.angleMode));
    } catch {
      return "";
    }
  }, [expression, settings.angleMode]);

  useEffect(() => {
    if (!bindKeyboard) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      const key = event.key;
      if (/^[0-9.+\-*/^()%!]$/.test(key)) {
        event.preventDefault();
        insert(key);
      } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        evaluateNow();
      } else if (key === "Backspace") {
        event.preventDefault();
        backspace();
      } else if (key === "Escape" || key.toLowerCase() === "c") {
        event.preventDefault();
        clear();
      } else if (key === "x" || key === "X") {
        event.preventDefault();
        insert("*");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bindKeyboard, insert, evaluateNow, backspace, clear]);

  return {
    expression,
    setExpression,
    result,
    error,
    setError,
    explanation,
    preview,
    insert,
    clear,
    backspace,
    toggleSign,
    evaluateNow,
    useResult,
  };
}
