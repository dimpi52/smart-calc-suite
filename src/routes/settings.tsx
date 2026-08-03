import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSettings } from "@/context/SettingsContext";
import type { ThemeId, VoiceLang } from "@/types";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Calci Pro" },
      {
        name: "description",
        content: "Choose a theme, voice language, angle mode and history preferences for Calci Pro.",
      },
      { property: "og:title", content: "Settings — Calci Pro" },
      { property: "og:description", content: "Personalise themes, voice and history behaviour." },
    ],
  }),
  component: SettingsPage,
});

const THEMES: { id: ThemeId; label: string; hint: string }[] = [
  { id: "light", label: "Light", hint: "Clean daylight" },
  { id: "dark", label: "Dark", hint: "Default deep slate" },
  { id: "glass", label: "Glass", hint: "Frosted translucency" },
  { id: "neon", label: "Neon", hint: "High-contrast glow" },
  { id: "terminal", label: "Terminal", hint: "Green on black" },
];

const LANGS: { id: VoiceLang; label: string }[] = [
  { id: "en-IN", label: "English" },
  { id: "hi-IN", label: "हिन्दी (Hindi)" },
  { id: "te-IN", label: "తెలుగు (Telugu)" },
];

function SettingsPage() {
  const { settings, setTheme, setVoiceLang, toggleVoiceOutput, setSaveHistory, setHistoryLimit, setAngleMode } =
    useSettings();

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Everything is stored locally on this device." />

      <Card className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold">Theme</h2>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => setTheme(theme.id)}
              aria-pressed={settings.theme === theme.id}
              className={`rounded-2xl border p-4 text-left transition-all ${
                settings.theme === theme.id
                  ? "border-primary bg-primary/10 shadow-[var(--shadow-glow)]"
                  : "border-border/70 bg-secondary/40 hover:bg-accent"
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-medium">{theme.label}</span>
                {settings.theme === theme.id ? <Check className="size-4 text-primary" aria-hidden="true" /> : null}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">{theme.hint}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="glass-panel space-y-5 rounded-3xl p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold">Voice &amp; math</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="lang">Voice language</Label>
            <Select value={settings.voiceLang} onValueChange={(value) => setVoiceLang(value as VoiceLang)}>
              <SelectTrigger id="lang">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGS.map((lang) => (
                  <SelectItem key={lang.id} value={lang.id}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="angle">Angle mode</Label>
            <Select value={settings.angleMode} onValueChange={(value) => setAngleMode(value as "deg" | "rad")}>
              <SelectTrigger id="angle">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="deg">Degrees</SelectItem>
                <SelectItem value="rad">Radians</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl bg-secondary/40 px-4 py-3">
          <div className="min-w-0">
            <Label htmlFor="voice-out">Speak answers aloud</Label>
            <p className="text-xs text-muted-foreground">Reads each result using your device voice.</p>
          </div>
          <Switch id="voice-out" checked={settings.voiceOutput} onCheckedChange={toggleVoiceOutput} />
        </div>
      </Card>

      <Card className="glass-panel space-y-5 rounded-3xl p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold">History</h2>
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-secondary/40 px-4 py-3">
          <div className="min-w-0">
            <Label htmlFor="save-history">Save calculations</Label>
            <p className="text-xs text-muted-foreground">Keep a private log on this device.</p>
          </div>
          <Switch id="save-history" checked={settings.saveHistory} onCheckedChange={setSaveHistory} />
        </div>
        <div className="space-y-3">
          <Label htmlFor="limit">History limit — {settings.historyLimit} entries</Label>
          <Slider
            id="limit"
            min={10}
            max={500}
            step={10}
            value={[settings.historyLimit]}
            onValueChange={(value) => setHistoryLimit(value[0] ?? 100)}
          />
        </div>
        <Button variant="outline" asChild>
          <a href="/history">Open history</a>
        </Button>
      </Card>
    </div>
  );
}
