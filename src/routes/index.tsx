import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Binary, Calculator, History, LineChart, Mic, Ruler, Sparkles, Wrench } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useHistory } from "@/context/HistoryContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Calci Pro — AI Smart Scientific Calculator" },
      {
        name: "description",
        content:
          "Calci Pro is a scientific calculator with voice input, graph plotting, unit conversion, programmer mode and step-by-step explanations.",
      },
      { property: "og:title", content: "Calci Pro — AI Smart Scientific Calculator" },
      {
        property: "og:description",
        content: "Scientific, voice, graphing, converter and programmer calculators with step-by-step working.",
      },
    ],
  }),
  component: Dashboard,
});

const MODULES = [
  {
    url: "/calculator",
    icon: Calculator,
    title: "Scientific Calculator",
    text: "Trig, logs, powers, factorials, keyboard shortcuts and live preview.",
  },
  { url: "/voice", icon: Mic, title: "Voice Calculator", text: "Speak a calculation in English, Hindi or Telugu." },
  { url: "/graph", icon: LineChart, title: "Graph Plotter", text: "Plot any function with zoom, pan and reset." },
  { url: "/tools", icon: Wrench, title: "Engineering Tools", text: "Percentages, geometry, Ohm's law, quadratics." },
  { url: "/converter", icon: Ruler, title: "Unit Converter", text: "Twelve categories from length to data size." },
  { url: "/programmer", icon: Binary, title: "Programmer Mode", text: "Bases plus AND, OR, XOR, NOT and shifts." },
] as const;

function Dashboard() {
  const { entries } = useHistory();
  const recent = entries.slice(0, 4);

  return (
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-10"
      >
        <Badge variant="secondary" className="rounded-full">
          <Sparkles className="size-3.5" aria-hidden="true" /> Step-by-step explanations built in
        </Badge>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Every calculation, <span className="text-primary">explained</span>.
        </h1>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
          Calci Pro brings scientific math, voice input, graphing, conversions and programmer tools together — with
          working shown for each answer and everything stored privately on your device.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/calculator">Start calculating</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/voice">Try voice input</Link>
          </Button>
        </div>
      </motion.section>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold">Modules</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((module, index) => (
            <motion.div
              key={module.url}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Link to={module.url} className="block h-full">
                <Card className="glass-panel card-hover h-full space-y-2 rounded-2xl p-5">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary/15 text-primary">
                    <module.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-semibold">{module.title}</h3>
                  <p className="text-sm text-muted-foreground">{module.text}</p>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold">Recent</h2>
          <Button asChild variant="ghost" size="sm">
            <Link to="/history">
              <History aria-hidden="true" /> All history
            </Link>
          </Button>
        </div>
        {recent.length === 0 ? (
          <Card className="glass-panel rounded-2xl border-dashed p-8 text-center text-sm text-muted-foreground">
            Your recent calculations will appear here.
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {recent.map((entry) => (
              <Card key={entry.id} className="glass-panel rounded-2xl p-4">
                <p className="numeric truncate text-sm text-muted-foreground">{entry.expression}</p>
                <p className="numeric truncate text-lg font-semibold text-primary">= {entry.result}</p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
