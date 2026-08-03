export type ThemeId = "light" | "dark" | "glass" | "neon" | "terminal";
export type VoiceLang = "en-IN" | "hi-IN" | "te-IN";

export interface Settings {
  theme: ThemeId;
  voiceLang: VoiceLang;
  voiceOutput: boolean;
  saveHistory: boolean;
  historyLimit: number;
  angleMode: "deg" | "rad";
}

export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  source: "keypad" | "voice" | "programmer" | "tool";
}
