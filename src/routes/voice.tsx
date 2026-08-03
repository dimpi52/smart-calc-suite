import { useCallback, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { AlertCircle, Loader2, Mic, MicOff, Volume2 } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/PageHeader";
import { StepsCard } from "@/components/calculator/StepsCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCalculator } from "@/hooks/useCalculator";
import { useSpeechRecognition } from "@/hooks/useSpeech";
import { useSettings } from "@/context/SettingsContext";
import { speechToExpression } from "@/lib/voice/speechToExpression";

export const Route = createFileRoute("/voice")({
  head: () => ({
    meta: [
      { title: "Voice Calculator — Calci Pro" },
      {
        name: "description",
        content: "Speak naturally and Calci Pro turns your words into a math expression and solves it aloud.",
      },
      { property: "og:title", content: "Voice Calculator — Calci Pro" },
      {
        property: "og:description",
        content: "Hands-free calculations in English, Hindi and Telugu with spoken answers.",
      },
    ],
  }),
  component: VoicePage,
});

const EXAMPLES = [
  "Twenty plus five",
  "Square root of eighty one",
  "Ten power three",
  "Twenty percent of five hundred",
  "Sin thirty",
  "Log one hundred",
];

function VoicePage() {
  const calc = useCalculator({ source: "voice" });
  const { settings } = useSettings();
  const [heard, setHeard] = useState("");

  const onTranscript = useCallback(
    (text: string) => {
      setHeard(text);
      const expression = speechToExpression(text);
      if (!expression) {
        calc.setError("Unable to recognize speech. Please try again.");
        return;
      }
      calc.setExpression(expression);
      calc.setError("");
    },
    [calc],
  );

  const onError = useCallback((message: string) => {
    toast.error(message);
  }, []);

  const { listening, supported, start, stop } = useSpeechRecognition({
    lang: settings.voiceLang,
    onTranscript,
    onError,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Voice Calculator"
        description="Talk to your calculator — review the expression, edit it, then solve."
        actions={
          <Badge variant="secondary" className="rounded-full">
            {settings.voiceLang}
          </Badge>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Card className="glass-panel flex flex-col items-center rounded-3xl p-8 text-center">
            <motion.div
              animate={listening ? { scale: [1, 1.08, 1] } : { scale: 1 }}
              transition={{ repeat: listening ? Infinity : 0, duration: 1.4 }}
            >
              <Button
                size="lg"
                variant={listening ? "destructive" : "default"}
                className="size-24 rounded-full"
                onClick={() => (listening ? stop() : start())}
                aria-label={listening ? "Stop listening" : "Start voice input"}
              >
                {listening ? <MicOff className="size-8" /> : <Mic className="size-8" />}
              </Button>
            </motion.div>
            <p className="mt-5 text-sm font-medium" aria-live="polite">
              {listening ? (
                <span className="flex items-center gap-2 text-primary">
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Listening…
                </span>
              ) : (
                "Tap the microphone and speak your calculation"
              )}
            </p>
            {!supported ? (
              <p className="mt-3 flex items-center gap-2 text-sm text-destructive" role="alert">
                <AlertCircle className="size-4" aria-hidden="true" /> Voice input isn't supported in this browser.
              </p>
            ) : null}
            {heard ? (
              <p className="mt-4 max-w-md text-sm text-muted-foreground">
                Heard: <span className="font-medium text-foreground">“{heard}”</span>
              </p>
            ) : null}
          </Card>

          <Card className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
            <div>
              <label htmlFor="voice-expression" className="text-sm font-medium">
                Converted expression (editable)
              </label>
              <Input
                id="voice-expression"
                value={calc.expression}
                onChange={(event) => calc.setExpression(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") calc.evaluateNow();
                }}
                placeholder="e.g. 20+5"
                className="numeric mt-2 h-12 text-lg"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={calc.evaluateNow}>Solve</Button>
              <Button variant="outline" onClick={calc.clear}>
                Clear
              </Button>
              {settings.voiceOutput ? (
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Volume2 className="size-3.5" aria-hidden="true" /> Answers are read aloud
                </span>
              ) : null}
            </div>
            {calc.result ? (
              <p className="numeric text-3xl font-bold text-primary" aria-live="polite">
                = {calc.result}
              </p>
            ) : null}
            {calc.error ? (
              <p className="flex items-center gap-2 text-sm text-destructive" role="alert">
                <AlertCircle className="size-4" aria-hidden="true" /> {calc.error}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2 pt-2">
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => onTranscript(example)}
                  className="rounded-full border border-border/70 bg-secondary/50 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {example}
                </button>
              ))}
            </div>
          </Card>
        </div>

        <StepsCard explanation={calc.explanation} />
      </div>
    </div>
  );
}
