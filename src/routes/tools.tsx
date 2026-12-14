import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Percent, Circle, Triangle, Zap, Sigma } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/math/parser";
import { useHistory } from "@/context/HistoryContext";
import { PnCSolver } from "@/components/calculator/PnCSolver";

export const Route = createFileRoute("/tools")({
  head: () => ({
    meta: [
      { title: "Engineering Tools — Calci Pro" },
      {
        name: "description",
        content: "Percentages, circle and triangle geometry, Ohm's law and quadratic roots in one toolkit.",
      },
      { property: "og:title", content: "Engineering Tools — Calci Pro" },
      { property: "og:description", content: "Practical engineering and everyday math helpers." },
    ],
  }),
  component: ToolsPage,
});

function num(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function ToolCard({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Percent;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="glass-panel card-hover space-y-4 rounded-3xl p-5 sm:p-6">
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
        <Icon className="size-4.5 text-primary" aria-hidden="true" />
        {title}
      </h2>
      {children}
    </Card>
  );
}

function Result({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-secondary/40 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="numeric text-xl font-semibold text-primary" aria-live="polite">
        {value}
      </p>
    </div>
  );
}

function ToolsPage() {
  const { add } = useHistory();

  const [pctValue, setPctValue] = useState("20");
  const [pctOf, setPctOf] = useState("500");
  const [radius, setRadius] = useState("5");
  const [base, setBase] = useState("6");
  const [height, setHeight] = useState("4");
  const [voltage, setVoltage] = useState("12");
  const [current, setCurrent] = useState("2");
  const [qa, setQa] = useState("1");
  const [qb, setQb] = useState("-3");
  const [qc, setQc] = useState("2");

  const percent = useMemo(() => {
    const p = num(pctValue);
    const v = num(pctOf);
    return p === null || v === null ? "—" : formatNumber((p / 100) * v);
  }, [pctValue, pctOf]);

  const circle = useMemo(() => {
    const r = num(radius);
    if (r === null) return null;
    return { area: formatNumber(Math.PI * r * r), circumference: formatNumber(2 * Math.PI * r) };
  }, [radius]);

  const triangle = useMemo(() => {
    const b = num(base);
    const h = num(height);
    return b === null || h === null ? "—" : formatNumber(0.5 * b * h);
  }, [base, height]);

  const ohms = useMemo(() => {
    const v = num(voltage);
    const i = num(current);
    if (v === null || i === null || i === 0) return null;
    return { resistance: formatNumber(v / i), power: formatNumber(v * i) };
  }, [voltage, current]);

  const quadratic = useMemo(() => {
    const a = num(qa);
    const b = num(qb);
    const c = num(qc);
    if (a === null || b === null || c === null || a === 0) return "Enter a non-zero value for a.";
    const d = b * b - 4 * a * c;
    if (d < 0) {
      const re = formatNumber(-b / (2 * a));
      const im = formatNumber(Math.sqrt(-d) / (2 * a));
      return `${re} + ${im}i and ${re} − ${im}i`;
    }
    const r1 = formatNumber((-b + Math.sqrt(d)) / (2 * a));
    const r2 = formatNumber((-b - Math.sqrt(d)) / (2 * a));
    return d === 0 ? `x = ${r1} (double root)` : `x = ${r1} and x = ${r2}`;
  }, [qa, qb, qc]);

  return (
    <div className="space-y-6">
      <PageHeader title="Engineering Tools" description="Everyday and engineering formulas, ready to use." />

      <div className="grid gap-6 lg:grid-cols-2">
        <PnCSolver />
        <ToolCard icon={Percent} title="Percentage">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pct">Percentage (%)</Label>
              <Input id="pct" value={pctValue} onChange={(e) => setPctValue(e.target.value)} className="numeric h-11" inputMode="decimal" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pct-of">Of value</Label>
              <Input id="pct-of" value={pctOf} onChange={(e) => setPctOf(e.target.value)} className="numeric h-11" inputMode="decimal" />
            </div>
          </div>
          <Result label={`${pctValue}% of ${pctOf}`} value={percent} />
          <Button
            variant="outline"
            onClick={() => add({ expression: `${pctValue}% of ${pctOf}`, result: percent, source: "tool" })}
          >
            Save to history
          </Button>
        </ToolCard>

        <ToolCard icon={Circle} title="Circle">
          <div className="space-y-1.5">
            <Label htmlFor="radius">Radius</Label>
            <Input id="radius" value={radius} onChange={(e) => setRadius(e.target.value)} className="numeric h-11" inputMode="decimal" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Result label="Area" value={circle?.area ?? "—"} />
            <Result label="Circumference" value={circle?.circumference ?? "—"} />
          </div>
        </ToolCard>

        <ToolCard icon={Triangle} title="Triangle area">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="tri-base">Base</Label>
              <Input id="tri-base" value={base} onChange={(e) => setBase(e.target.value)} className="numeric h-11" inputMode="decimal" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tri-height">Height</Label>
              <Input id="tri-height" value={height} onChange={(e) => setHeight(e.target.value)} className="numeric h-11" inputMode="decimal" />
            </div>
          </div>
          <Result label="Area" value={triangle} />
        </ToolCard>

        <ToolCard icon={Zap} title="Ohm's law">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="volts">Voltage (V)</Label>
              <Input id="volts" value={voltage} onChange={(e) => setVoltage(e.target.value)} className="numeric h-11" inputMode="decimal" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="amps">Current (A)</Label>
              <Input id="amps" value={current} onChange={(e) => setCurrent(e.target.value)} className="numeric h-11" inputMode="decimal" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Result label="Resistance (Ω)" value={ohms?.resistance ?? "—"} />
            <Result label="Power (W)" value={ohms?.power ?? "—"} />
          </div>
        </ToolCard>

        <ToolCard icon={Sigma} title="Quadratic solver (ax² + bx + c)">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { id: "qa", label: "a", value: qa, set: setQa },
              { id: "qb", label: "b", value: qb, set: setQb },
              { id: "qc", label: "c", value: qc, set: setQc },
            ].map((field) => (
              <div key={field.id} className="space-y-1.5">
                <Label htmlFor={field.id}>{field.label}</Label>
                <Input
                  id={field.id}
                  value={field.value}
                  onChange={(e) => field.set(e.target.value)}
                  className="numeric h-11"
                  inputMode="decimal"
                />
              </div>
            ))}
          </div>
          <Result label="Roots" value={quadratic} />
        </ToolCard>
      </div>
    </div>
  );
}
