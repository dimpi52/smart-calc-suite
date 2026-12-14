import { createFileRoute } from "@tanstack/react-router";
import { Check, RotateCcw, UserRound } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSettings } from "@/context/SettingsContext";
import { isValidName, normalizeName, useProfile } from "@/context/ProfileContext";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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
  const { profile, saveName, clearPersonalization } = useProfile();
  const [name, setName] = useState(profile.name);
  const [nameError, setNameError] = useState("");
  useEffect(() => setName(profile.name), [profile.name]);
  const saveProfile = () => {
    if (!isValidName(name)) { setNameError("Use 2–30 characters."); return; }
    saveName(name);
    setName(normalizeName(name));
    setNameError("");
    toast.success("Profile saved");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Everything is stored locally on this device." />

      <Card className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2"><UserRound className="size-5 text-primary" /><h2 className="font-display text-lg font-bold">Profile</h2></div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="space-y-2"><Label htmlFor="profile-name">Your name</Label><Input id="profile-name" value={name} onChange={(event) => { setName(event.target.value); setNameError(""); }} placeholder="Enter your name" maxLength={60} className="h-10 rounded-xl bg-secondary/40" aria-invalid={Boolean(nameError)} />{nameError ? <p className="text-xs font-medium text-destructive">{nameError}</p> : <p className="text-xs text-muted-foreground">Used in your dashboard welcome.</p>}</div>
          <Button onClick={saveProfile}>Save changes</Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-secondary/20 px-4 py-3">
          <div>
            <p className="text-sm font-medium">Clear Personalization</p>
            <p className="text-xs text-muted-foreground">Show the first-launch welcome popup again after reload.</p>
          </div>
          <Button variant="outline" onClick={() => { clearPersonalization(); toast.success("Personalization cleared"); }}>
            <RotateCcw className="size-4" /> Clear
          </Button>
        </div>
      </Card>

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
