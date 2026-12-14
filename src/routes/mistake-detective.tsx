import { useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, RotateCcw, SearchCheck } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { checkStudentSolution, type DetectiveResult } from "@/lib/math/mistakeDetective";

export const Route = createFileRoute("/mistake-detective")({
  head: () => ({
    meta: [
      { title: "Mistake Detective — Calci Pro" },
      { name: "description", content: "Check algebra and arithmetic steps privately and offline." },
    ],
  }),
  component: MistakeDetectivePage,
});

function MistakeDetectivePage() {
  const [question, setQuestion] = useState("");
  const [studentSolution, setStudentSolution] = useState("");
  const [result, setResult] = useState<DetectiveResult | null>(null);
  const [formError, setFormError] = useState("");

  const check = () => {
    setFormError("");
    const checked = checkStudentSolution(question, studentSolution);
    if (checked.status === "unsupported" && (!question.trim() || !studentSolution.trim())) {
      setFormError(checked.message);
      setResult(null);
      return;
    }
    setResult(checked);
  };

  const clear = () => {
    setQuestion("");
    setStudentSolution("");
    setResult(null);
    setFormError("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mistake Detective"
        description="Check each step with an offline math verifier. Your work stays on this device."
      />

      <Card className="glass-panel space-y-5 rounded-3xl p-5 sm:p-6">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="detective-question">Math question</Label>
            <Textarea
              id="detective-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="For example: 2x + 3 = 9"
              className="min-h-28 resize-y bg-secondary/25"
            />
            <p className="text-xs text-muted-foreground">
              Supports arithmetic and linear or quadratic equations in x, including fractions.
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="detective-solution">Your step-by-step solution</Label>
            <Textarea
              id="detective-solution"
              value={studentSolution}
              onChange={(event) => setStudentSolution(event.target.value)}
              placeholder={"2x + 3 = 9\n2x = 6\nx = 3"}
              className="min-h-36 resize-y bg-secondary/25"
            />
            <p className="text-xs text-muted-foreground">Put each step on its own line.</p>
          </div>
        </div>

        {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={check}>
            <SearchCheck aria-hidden="true" /> Check My Solution
          </Button>
          <Button variant="outline" onClick={clear}>
            <RotateCcw aria-hidden="true" /> Clear
          </Button>
        </div>
      </Card>

      {result && <DetectiveReport result={result} />}
    </div>
  );
}

function DetectiveReport({ result }: { result: DetectiveResult }) {
  return (
    <section className="space-y-4" aria-live="polite">
      {result.status === "unsupported" ? (
        <>
          <ReportSection title="Original Question">{result.question}</ReportSection>
          <ReportSection title="Student's Solution">
            {result.studentSteps.length ? result.studentSteps.join("\n") : "No steps entered."}
          </ReportSection>
          <Alert variant="destructive" className="glass-panel">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>Unable to verify this work</AlertTitle>
            <AlertDescription>{result.message}</AlertDescription>
          </Alert>
        </>
      ) : result.status === "correct" ? (
        <>
          <Alert className="glass-panel border-primary/40 bg-primary/10">
            <CheckCircle2 aria-hidden="true" className="text-primary" />
            <AlertTitle>Excellent! All your steps are correct.</AlertTitle>
            <AlertDescription>The checked equalities preserve the original answer.</AlertDescription>
          </Alert>
          <ReportSection title="Original Question">{result.question}</ReportSection>
          <ReportSection title="Student's Solution">{result.studentSteps.join("\n")}</ReportSection>
          <SolutionSection steps={result.completeSolution} />
        </>
      ) : (
        <>
          <ReportSection title="Original Question">{result.question}</ReportSection>
          <ReportSection title="Student's Solution">{result.studentSteps.join("\n")}</ReportSection>
          <ReportSection title="First Incorrect Step">
            <span className="text-destructive">Step {result.incorrectStepIndex + 1}: {result.incorrectStep}</span>
          </ReportSection>
          <ReportSection title="Why It Is Wrong">{result.whyWrong}</ReportSection>
          <ReportSection title="Correct Step">{result.correctStep}</ReportSection>
          <SolutionSection steps={result.completeSolution} />
        </>
      )}
    </section>
  );
}

function ReportSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="glass-panel space-y-2 rounded-2xl p-4 sm:p-5">
      <h2 className="font-display text-sm font-bold">{title}</h2>
      <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{children}</p>
    </Card>
  );
}

function SolutionSection({ steps }: { steps: string[] }) {
  return (
    <Card className="glass-panel space-y-3 rounded-2xl p-4 sm:p-5">
      <h2 className="font-display text-base font-bold">Complete Correct Solution</h2>
      <ol className="space-y-2">
        {steps.map((step, index) => (
          <li key={`${step}-${index}`} className="flex gap-3 text-sm">
            <span className="numeric grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
              {index + 1}
            </span>
            <span className="min-w-0 break-words text-muted-foreground">{step}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
