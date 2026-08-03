import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeftRight } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORIES, convert } from "@/lib/units";
import { formatNumber } from "@/lib/math/parser";

export const Route = createFileRoute("/converter")({
  head: () => ({
    meta: [
      { title: "Engineering Unit Converter — Calci Pro" },
      {
        name: "description",
        content:
          "Convert length, weight, temperature, pressure, energy, power, data and more with engineering precision.",
      },
      { property: "og:title", content: "Engineering Unit Converter — Calci Pro" },
      { property: "og:description", content: "Twelve unit categories, instant two-way conversion." },
    ],
  }),
  component: ConverterPage,
});

function ConverterPage() {
  const [categoryId, setCategoryId] = useState(CATEGORIES[0]!.id);
  const category = CATEGORIES.find((c) => c.id === categoryId)!;
  const [from, setFrom] = useState(category.units[0]!.id);
  const [to, setTo] = useState(category.units[1]!.id);
  const [value, setValue] = useState("1");

  const result = useMemo(() => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric)) return "";
    try {
      return formatNumber(convert(numeric, categoryId, from, to));
    } catch {
      return "";
    }
  }, [value, categoryId, from, to]);

  const switchCategory = (id: string) => {
    const next = CATEGORIES.find((c) => c.id === id)!;
    setCategoryId(id);
    setFrom(next.units[0]!.id);
    setTo((next.units[1] ?? next.units[0]!).id);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Unit Converter" description="Twelve engineering categories, converted instantly." />

      <Tabs value={categoryId} onValueChange={switchCategory}>
        <TabsList className="flex h-auto flex-wrap justify-start gap-1 rounded-2xl p-1.5">
          {CATEGORIES.map((c) => (
            <TabsTrigger key={c.id} value={c.id} className="rounded-xl text-xs sm:text-sm">
              {c.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <div className="space-y-2">
            <Label htmlFor="from-value">From</Label>
            <Input
              id="from-value"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              inputMode="decimal"
              className="numeric h-12 text-lg"
            />
            <Select value={from} onValueChange={setFrom}>
              <SelectTrigger aria-label="Convert from unit">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {category.units.map((unit) => (
                  <SelectItem key={unit.id} value={unit.id}>
                    {unit.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="outline"
            size="icon"
            aria-label="Swap units"
            className="mx-auto min-h-11 min-w-11 rounded-full"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
          >
            <ArrowLeftRight />
          </Button>

          <div className="space-y-2">
            <Label htmlFor="to-value">To</Label>
            <Input
              id="to-value"
              value={result}
              readOnly
              aria-live="polite"
              className="numeric h-12 bg-secondary/40 text-lg font-semibold text-primary"
            />
            <Select value={to} onValueChange={setTo}>
              <SelectTrigger aria-label="Convert to unit">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {category.units.map((unit) => (
                  <SelectItem key={unit.id} value={unit.id}>
                    {unit.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>
    </div>
  );
}
