import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertCircle, RotateCcw, ZoomIn, ZoomOut, MoveHorizontal } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { makeFunction } from "@/lib/math/parser";

export const Route = createFileRoute("/graph")({
  head: () => ({
    meta: [
      { title: "Function Graph Plotter — Calci Pro" },
      {
        name: "description",
        content: "Plot y = x², sin(x), log(x) and more with zoom, pan and instant reset.",
      },
      { property: "og:title", content: "Function Graph Plotter — Calci Pro" },
      { property: "og:description", content: "Visualise any single-variable function interactively." },
    ],
  }),
  component: GraphPage,
});

const PRESETS = ["x^2", "x^3", "sin(x)", "cos(x)", "tan(x)", "log(x)", "sqrt(x)", "1/x"];

function GraphPage() {
  const [expression, setExpression] = useState("x^2");
  const [center, setCenter] = useState(0);
  const [span, setSpan] = useState(10);

  const { data, error } = useMemo(() => {
    try {
      const fn = makeFunction(expression.replace(/^y\s*=\s*/i, ""));
      const points: { x: number; y: number | null }[] = [];
      const steps = 400;
      for (let i = 0; i <= steps; i++) {
        const x = center - span + (2 * span * i) / steps;
        let y: number | null = null;
        try {
          const value = fn(x);
          y = Number.isFinite(value) && Math.abs(value) < 1e6 ? Number(value.toFixed(6)) : null;
        } catch {
          y = null;
        }
        points.push({ x: Number(x.toFixed(4)), y });
      }
      return { data: points, error: "" };
    } catch {
      return { data: [], error: "That function couldn't be plotted. Try something like sin(x) or x^2." };
    }
  }, [expression, center, span]);

  const reset = () => {
    setCenter(0);
    setSpan(10);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Graph Plotter" description="Plot any single-variable function and explore it." />

      <Card className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:flex">
          <div className="min-w-0 flex-1">
            <label htmlFor="fn" className="text-sm font-medium">
              y =
            </label>
            <Input
              id="fn"
              value={expression}
              onChange={(event) => setExpression(event.target.value)}
              className="numeric mt-2 h-11"
              placeholder="x^2"
            />
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" size="icon" aria-label="Zoom in" onClick={() => setSpan((s) => Math.max(0.5, s / 1.5))}>
              <ZoomIn />
            </Button>
            <Button variant="outline" size="icon" aria-label="Zoom out" onClick={() => setSpan((s) => Math.min(500, s * 1.5))}>
              <ZoomOut />
            </Button>
            <Button variant="outline" size="icon" aria-label="Pan left" onClick={() => setCenter((c) => c - span / 3)}>
              <MoveHorizontal className="rotate-180" />
            </Button>
            <Button variant="outline" size="icon" aria-label="Pan right" onClick={() => setCenter((c) => c + span / 3)}>
              <MoveHorizontal />
            </Button>
            <Button variant="outline" size="icon" aria-label="Reset view" onClick={reset}>
              <RotateCcw />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setExpression(preset)}
              className="numeric rounded-full border border-border/70 bg-secondary/50 px-3 py-1.5 text-xs transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              y = {preset}
            </button>
          ))}
        </div>

        {error ? (
          <p className="flex items-center gap-2 text-sm text-destructive" role="alert">
            <AlertCircle className="size-4" aria-hidden="true" /> {error}
          </p>
        ) : (
          <div className="h-[360px] w-full rounded-2xl bg-secondary/30 p-2 sm:h-[460px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="x"
                  type="number"
                  domain={[center - span, center + span]}
                  stroke="var(--color-muted-foreground)"
                  tick={{ fontSize: 11 }}
                />
                <YAxis stroke="var(--color-muted-foreground)" tick={{ fontSize: 11 }} />
                <ReferenceLine y={0} stroke="var(--color-muted-foreground)" />
                <ReferenceLine x={0} stroke="var(--color-muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "0.75rem",
                    color: "var(--color-popover-foreground)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="y"
                  stroke="var(--color-primary)"
                  strokeWidth={2.5}
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Viewing x from {(center - span).toFixed(2)} to {(center + span).toFixed(2)} · trig functions use radians here.
        </p>
      </Card>
    </div>
  );
}
