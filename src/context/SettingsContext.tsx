import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Settings, ThemeId, VoiceLang } from "@/types";

const DEFAULTS: Settings = {
  theme: "dark",
  voiceLang: "en-IN",
  voiceOutput: true,
  saveHistory: true,
  historyLimit: 100,
  angleMode: "deg",
};

interface SettingsApi {
  settings: Settings;
  setTheme: (theme: ThemeId) => void;
  setVoiceLang: (lang: VoiceLang) => void;
  toggleVoiceOutput: (on: boolean) => void;
  setSaveHistory: (on: boolean) => void;
  setHistoryLimit: (n: number) => void;
  setAngleMode: (mode: "deg" | "rad") => void;
}

const SettingsContext = createContext<SettingsApi | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useLocalStorage<Settings>("calcipro.settings", DEFAULTS);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark");
    if (settings.theme === "dark" || settings.theme === "neon" || settings.theme === "terminal" || settings.theme === "glass") {
      root.classList.add("dark");
    }
    root.dataset['theme'] = settings.theme;
    root.style.colorScheme = settings.theme === "light" ? "light" : "dark";
  }, [settings.theme]);

  const api = useMemo<SettingsApi>(
    () => ({
      settings,
      setTheme: (theme) => setSettings((s) => ({ ...s, theme })),
      setVoiceLang: (voiceLang) => setSettings((s) => ({ ...s, voiceLang })),
      toggleVoiceOutput: (voiceOutput) => setSettings((s) => ({ ...s, voiceOutput })),
      setSaveHistory: (saveHistory) => setSettings((s) => ({ ...s, saveHistory })),
      setHistoryLimit: (historyLimit) => setSettings((s) => ({ ...s, historyLimit })),
      setAngleMode: (angleMode) => setSettings((s) => ({ ...s, angleMode })),
    }),
    [settings, setSettings],
  );

  return <SettingsContext.Provider value={api}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsApi {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
