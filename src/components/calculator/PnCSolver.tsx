import { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Clipboard, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type PnCMode,
  type PnCSolution,
  generatePnCSolution,
} from "@/lib/math/permutationCombination";

function readWholeNumber(value: string): number | null {
  if (!/^\d+$/.test(value.trim())) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function solutionText(solution: PnCSolution) {
  return [
    `${solution.mode === "permutation" ? "Permutation" : "Combination"}: n = ${solution.n}, r = ${solution.r}`,
    "",
    ...solution.steps.flatMap((step, index) => [
      `Step ${index + 1} — ${step.title}`,
      ...step.content,
      "",
    ]),
  ].join("\n");
}

export function PnCSolver() {
  const [mode, setMode] = useState<PnCMode>("permutation");
  const [nValue, setNValue] = useState("5");
  const [rValue, setRValue] = useState("2");
  const [solution, setSolution] = useState<PnCSolution | null>(null);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState<"solution" | "formula" | null>(null);

  const formula = mode === "permutation" ? "nP r = n! / (n − r)!" : "nC r = n! / [r! × (n − r)!]";
  const isLarge = useMemo(() => (readWholeNumber(nValue) ?? 0) > 100, [nValue]);

  function calculate() {
    const n = readWholeNumber(nValue);
    const r = readWholeNumber(rValue);
    if (n === null || r === null) {
      setError("Please enter whole numbers.");
      setSolution(null);
      return;
    }
    if (r > n) {
      setError("r cannot be greater than n.");
      setSolution(null);
      return;
    }
    if (n > 100) {
      setError("Please use n up to 100 so the factorial expansion stays readable.");
      setSolution(null);
      return;
    }
    const next = generatePnCSolution(mode, n, r);
    setError("");
    setSolution(next);
    setExpanded(new Set(next.steps.map((_, index) => index)));
  }

  async function copy(kind: "solution" | "formula") {
    const text = kind === "formula" ? formula : solution ? solutionText(solution) : "";
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    window.setTimeout(() => setCopied(null), 1600);
  }

  function clear() {
    setNValue("");
    setRValue("");
    setSolution(null);
    setError("");
    setExpanded(new Set());
  }

  return (
    <Card className="glass-panel space-y-5 rounded-3xl p-5 sm:p-6 lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">P&amp;C Solver</h2>
          <p className="text-sm text-muted-foreground">
            Learn each step behind permutations and combinations.
          </p>
        </div>
        <div
          className="flex rounded-xl bg-secondary/50 p-1"
          role="group"
          aria-label="Calculation type"
        >
          {(["permutation", "combination"] as const).map((item) => (
            <Button
              key={item}
              type="button"
              variant={mode === item ? "default" : "ghost"}
              size="sm"
              className="capitalize"
              onClick={() => {
                setMode(item);
                setSolution(null);
              }}
            >
              {item}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pnc-n">Total items (n)</Label>
          <Input
            id="pnc-n"
            value={nValue}
            onChange={(e) => setNValue(e.target.value)}
            inputMode="numeric"
            placeholder="e.g. 5"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pnc-r">Items selected (r)</Label>
          <Input
            id="pnc-r"
            value={rValue}
            onChange={(e) => setRValue(e.target.value)}
            inputMode="numeric"
            placeholder="e.g. 2"
          />
        </div>
      </div>
      {isLarge && (
        <p className="text-xs text-muted-foreground">
          For readable, step-by-step factorial expansions, n is limited to 100.
        </p>
      )}
      {error && (
        <p
          className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          role="alert"
        >
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button onClick={calculate}>Calculate</Button>
        <Button variant="outline" onClick={() => copy("formula")}>
          <Clipboard className="size-4" />
          {copied === "formula" ? "Copied" : "Copy formula"}
        </Button>
        <Button variant="ghost" onClick={clear}>
          <RotateCcw className="size-4" />
          Clear
        </Button>
      </div>

      {solution && (
        <section className="space-y-4 border-t border-border/70 pt-5" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold">Step-by-Step Solution</h3>
              <p className="text-sm text-muted-foreground">
                Follow the formula from values to answer.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setExpanded(new Set(solution.steps.map((_, index) => index)))}
              >
                Show all steps
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setExpanded(new Set())}>
                Hide steps
              </Button>
              <Button size="sm" variant="outline" onClick={() => copy("solution")}>
                {copied === "solution" ? (
                  <Check className="size-4" />
                ) : (
                  <Clipboard className="size-4" />
                )}
                {copied === "solution" ? "Copied" : "Copy solution"}
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            {solution.steps.map((step, index) => {
              const open = expanded.has(index);
              const final = step.title === "Final answer";
              return (
                <div
                  key={step.title}
                  className={
                    final
                      ? "rounded-2xl border border-primary/40 bg-primary/10"
                      : "rounded-2xl border border-border bg-secondary/20"
                  }
                >
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                    onClick={() =>
                      setExpanded((current) => {
                        const next = new Set(current);
                        if (open) next.delete(index);
                        else next.add(index);
                        return next;
                      })
                    }
                  >
                    <span>
                      <span className="mr-2 text-xs font-medium uppercase tracking-wide text-primary">
                        Step {index + 1}
                      </span>
                      <span className="font-medium">{step.title}</span>
                    </span>
                    {open ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                  </button>
                  {open && (
                    <div className="space-y-2 border-t border-border/70 px-4 py-3">
                      {step.content.map((line) => (
                        <p
                          key={line}
                          className={
                            final
                              ? "numeric text-xl font-bold text-primary"
                              : "numeric break-words text-sm leading-6 text-foreground/90"
                          }
                        >
                          {line}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </Card>
  );
}
