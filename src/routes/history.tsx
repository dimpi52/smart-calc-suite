import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Clock, RotateCcw, Search, Trash2 } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useHistory } from "@/context/HistoryContext";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Calculation History — Calci Pro" },
      {
        name: "description",
        content: "Search, reuse and manage every calculation, stored privately on your device.",
      },
      { property: "og:title", content: "Calculation History — Calci Pro" },
      { property: "og:description", content: "Your calculations with date, time, search and reuse." },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { entries, remove, clear } = useHistory();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.expression.toLowerCase().includes(q) || e.result.toLowerCase().includes(q));
  }, [entries, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart History"
        description="Every calculation, saved locally with date and time."
        actions={
          entries.length ? (
            <Button variant="outline" onClick={clear}>
              <Trash2 aria-hidden="true" /> Clear all
            </Button>
          ) : undefined
        }
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search expressions or results"
          aria-label="Search history"
          className="h-12 rounded-2xl pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="glass-panel rounded-3xl border-dashed p-10 text-center text-sm text-muted-foreground">
          <Clock className="mx-auto mb-3 size-5" aria-hidden="true" />
          {entries.length ? "No calculations match that search." : "No calculations yet — solve something to fill this up."}
        </Card>
      ) : (
        <ul className="space-y-3">
          {filtered.map((entry) => {
            const date = new Date(entry.timestamp);
            return (
              <li key={entry.id}>
                <Card className="glass-panel card-hover grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl p-4">
                  <div className="min-w-0">
                    <p className="numeric truncate text-sm text-muted-foreground">{entry.expression}</p>
                    <p className="numeric truncate text-xl font-semibold text-primary">= {entry.result}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="secondary" className="rounded-full">
                        {entry.source === "keypad" || entry.source === "voice" || entry.source === "programmer" || entry.source === "tool"
                          ? entry.source
                          : "Calculation"}
                      </Badge>
                      {date.toLocaleDateString()} · {date.toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Reuse ${entry.expression}`}
                      className="min-h-11 min-w-11"
                      onClick={() => {
                        void navigator.clipboard?.writeText(entry.expression);
                      }}
                    >
                      <RotateCcw />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${entry.expression}`}
                      className="min-h-11 min-w-11 text-destructive"
                      onClick={() => remove(entry.id)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
