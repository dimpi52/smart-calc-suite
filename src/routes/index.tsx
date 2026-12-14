import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ArrowRight,
  Binary,
  Calculator,
  CalendarDays,
  Clock3,
  History,
  LineChart,
  Mic,
  Ruler,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useHistory } from "@/context/HistoryContext";
import { useProfile } from "@/context/ProfileContext";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { HistoryEntry } from "@/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Calci Pro — AI Smart Scientific Calculator" },
      {
        name: "description",
        content:
          "Calci Pro brings scientific math, voice input, graphing, unit conversion and step-by-step explanations together.",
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
    text: "Trigonometry, powers and clear step-by-step working.",
  },
  { url: "/voice", icon: Mic, title: "Voice Calculator", text: "Speak a calculation in English, Hindi or Telugu." },
  { url: "/graph", icon: LineChart, title: "Graph Plotter", text: "Plot functions and explore them with zoom and pan." },
  { url: "/tools", icon: Wrench, title: "Engineering Tools", text: "Everyday formulas, geometry and quadratic roots." },
  { url: "/converter", icon: Ruler, title: "Unit Converter", text: "Convert across twelve engineering categories." },
  { url: "/programmer", icon: Binary, title: "Programmer Mode", text: "Work across number bases and bitwise operators." },
] as const;

const SOURCE_LABEL: Record<HistoryEntry["source"], string> = {
  keypad: "Calculator",
  voice: "Voice",
  programmer: "Programmer",
  tool: "Engineering tools",
};

function Dashboard() {
  const { entries } = useHistory();
  const { profile } = useProfile();
  const [favoriteUrls, setFavoriteUrls] = useLocalStorage<string[]>("calcipro.favorites", []);
  const recent = entries.slice(0, 4);
  const sourceCount = new Set(entries.map((entry) => entry.source)).size;
  const validFavorites = favoriteUrls.filter((url) => MODULES.some((module) => module.url === url));
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 5 ? "Good night" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const today = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(now);

  const toggleFavorite = (url: string) => {
    setFavoriteUrls((current) => current.includes(url) ? current.filter((item) => item !== url) : [...current, url]);
  };

  return (
    <div className="dashboard-page space-y-8 sm:space-y-10">
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32 }}
        className="dashboard-welcome glass-panel flex flex-wrap items-end justify-between gap-5 rounded-3xl p-5 sm:p-7"
      >
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Sparkles className="size-4" aria-hidden="true" /> {greeting}{profile.name ? `, ${profile.name}` : ""}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">Calci Pro</h1>
          <p className="mt-1 text-base font-medium text-foreground/85">Every calculation, explained.</p>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Your personal workspace for scientific calculations, graphs, conversions and clear solutions, all together in one place.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-secondary/35 px-3.5 py-2.5 text-sm text-muted-foreground">
          <CalendarDays className="size-4 text-primary" aria-hidden="true" />
          <time dateTime={now.toISOString()}>{today}</time>
        </div>
      </motion.section>

      <section aria-label="Your activity" className="grid gap-3 sm:grid-cols-3">
        <StatCard icon={History} label="Total Calculations" value={entries.length.toLocaleString()} detail="Saved on this device" />
        <StatCard icon={Wrench} label="Tools Used" value={String(sourceCount)} detail="From saved calculations" />
        <StatCard icon={Star} label="Favourite Tools" value={String(validFavorites.length)} detail="Star a module to save it" />
      </section>

      <section className="space-y-4" aria-labelledby="quick-access-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="section-kicker">Your workspace</p>
            <h2 id="quick-access-heading" className="mt-1 font-display text-xl font-bold sm:text-2xl">Quick access</h2>
          </div>
          <Badge variant="secondary" className="rounded-full">{MODULES.length} modules</Badge>
        </div>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {MODULES.map((module, index) => {
            const isFavorite = validFavorites.includes(module.url);
            return (
              <motion.div
                key={module.url}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: index * 0.035 }}
                className="min-w-0"
              >
                <Card className="module-card glass-panel card-hover flex h-full min-h-36 items-start gap-3 rounded-2xl p-4 sm:p-5">
                  <Link to={module.url} className="group/module flex min-w-0 flex-1 gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card">
                    <span className="module-icon grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover/module:bg-primary group-hover/module:text-primary-foreground">
                      <module.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-base font-semibold leading-5">{module.title}</span>
                      <span className="mt-1.5 block text-sm leading-5 text-muted-foreground">{module.text}</span>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary opacity-0 transition-opacity group-hover/module:opacity-100 group-focus-visible/module:opacity-100">
                        Open module <ArrowRight className="size-3.5" aria-hidden="true" />
                      </span>
                    </span>
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-10 shrink-0 rounded-xl text-muted-foreground hover:text-primary"
                    aria-label={`${isFavorite ? "Remove" : "Add"} ${module.title} ${isFavorite ? "from" : "to"} favourites`}
                    aria-pressed={isFavorite}
                    onClick={() => toggleFavorite(module.url)}
                  >
                    <Star className={`size-4 ${isFavorite ? "fill-primary text-primary" : ""}`} aria-hidden="true" />
                  </Button>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4" aria-labelledby="recent-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="section-kicker">Your saved work</p>
            <h2 id="recent-heading" className="mt-1 font-display text-xl font-bold sm:text-2xl">Recent calculations</h2>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-xl">
            <Link to="/history">View full history <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </div>
        {recent.length === 0 ? (
          <Card className="empty-state glass-panel rounded-2xl border-dashed p-7 text-center sm:p-9">
            <span className="mx-auto grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Calculator className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-3 font-display font-semibold">Your workspace is ready</h3>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
              Solve a calculation and, when history is enabled, your latest work will appear here.
            </p>
            <Button asChild className="mt-4 rounded-xl"><Link to="/calculator">Open calculator</Link></Button>
          </Card>
        ) : (
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            {recent.map((entry) => (
              <Card key={entry.id} className="history-card glass-panel flex min-w-0 items-center justify-between gap-3 rounded-2xl p-4">
                <div className="min-w-0">
                  <p className="numeric truncate text-sm text-muted-foreground" title={entry.expression}>{entry.expression}</p>
                  <p className="numeric mt-1 truncate text-xl font-semibold text-primary" title={entry.result}>= {entry.result}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock3 className="size-3.5" aria-hidden="true" />
                    {SOURCE_LABEL[entry.source] ?? "Calculation"} <span aria-hidden="true">·</span> {new Date(entry.timestamp).toLocaleString()}
                  </p>
                </div>
                <span className="hidden size-9 shrink-0 place-items-center rounded-xl bg-secondary/60 text-muted-foreground sm:grid">
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, detail }: { icon: typeof Calculator; label: string; value: string; detail: string }) {
  return (
    <Card className="stat-card glass-panel flex min-w-0 items-center gap-3 rounded-2xl p-4 sm:p-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-medium text-muted-foreground sm:text-sm">{label}</span>
        <span className="mt-0.5 block font-display text-2xl font-bold tracking-tight">{value}</span>
        <span className="block truncate text-xs text-muted-foreground">{detail}</span>
      </span>
    </Card>
  );
}
