import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle } from "lucide-react";

import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHistory } from "@/context/HistoryContext";

export const Route = createFileRoute("/programmer")({
  head: () => ({
    meta: [
      { title: "Programmer Calculator — Calci Pro" },
      {
        name: "description",
        content: "Convert between binary, octal, decimal and hex, and run AND, OR, XOR, NOT and shift operations.",
      },
      { property: "og:title", content: "Programmer Calculator — Calci Pro" },
      { property: "og:description", content: "Bases and bitwise operations for developers." },
    ],
  }),
  component: ProgrammerPage,
});

const BASES = [
  { base: 2, label: "Binary", pattern: /^[01]*$/ },
  { base: 8, label: "Octal", pattern: /^[0-7]*$/ },
  { base: 10, label: "Decimal", pattern: /^-?\d*$/ },
  { base: 16, label: "Hexadecimal", pattern: /^[0-9a-fA-F]*$/ },
] as const;

type BitOp = "AND" | "OR" | "XOR" | "NOT" | "SHL" | "SHR";
const OPS: BitOp[] = ["AND", "OR", "XOR", "NOT", "SHL", "SHR"];

function applyOp(a: number, b: number, op: BitOp): number {
  switch (op) {
    case "AND":
      return a & b;
    case "OR":
      return a | b;
    case "XOR":
      return a ^ b;
    case "NOT":
      return ~a;
    case "SHL":
      return a << b;
    case "SHR":
      return a >> b;
  }
}

function ProgrammerPage() {
  const [decimal, setDecimal] = useState(255);
  const [invalid, setInvalid] = useState("");
  const [a, setA] = useState("12");
  const [b, setB] = useState("10");
  const [op, setOp] = useState<BitOp>("AND");
  const { add } = useHistory();

  const handleBaseChange = (base: number, raw: string) => {
    const def = BASES.find((x) => x.base === base)!;
    if (!def.pattern.test(raw)) {
      setInvalid(`That isn't a valid ${def.label.toLowerCase()} value.`);
      return;
    }
    setInvalid("");
    if (raw === "" || raw === "-") {
      setDecimal(0);
      return;
    }
    const parsed = parseInt(raw, base);
    if (Number.isNaN(parsed)) {
      setInvalid("Please enter a valid number.");
      return;
    }
    setDecimal(parsed);
  };

  const bitwise = useMemo(() => {
    const na = Number(a);
    const nb = Number(b);
    if (!Number.isFinite(na) || (op !== "NOT" && !Number.isFinite(nb))) return null;
    const value = applyOp(Math.trunc(na), Math.trunc(nb || 0), op);
    return value;
  }, [a, b, op]);

  return (
    <div className="space-y-6">
      <PageHeader title="Programmer Mode" description="Base conversion and bitwise operations, side by side." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold">Number bases</h2>
          {BASES.map((def) => (
            <div key={def.base} className="space-y-1.5">
              <Label htmlFor={`base-${def.base}`}>
                {def.label} <span className="text-muted-foreground">(base {def.base})</span>
              </Label>
              <Input
                id={`base-${def.base}`}
                value={
                  def.base === 10
                    ? String(decimal)
                    : (decimal < 0 ? "-" : "") + Math.abs(decimal).toString(def.base).toUpperCase()
                }
                onChange={(event) => handleBaseChange(def.base, event.target.value)}
                className="numeric h-11"
                spellCheck={false}
              />
            </div>
          ))}
          {invalid ? (
            <p className="flex items-center gap-2 text-sm text-destructive" role="alert">
              <AlertCircle className="size-4" aria-hidden="true" /> {invalid}
            </p>
          ) : null}
        </Card>

        <Card className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold">Bitwise operations</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="op-a">Value A</Label>
              <Input id="op-a" value={a} onChange={(e) => setA(e.target.value)} inputMode="numeric" className="numeric h-11" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-b">Value B {op === "NOT" ? "(unused)" : ""}</Label>
              <Input
                id="op-b"
                value={b}
                onChange={(e) => setB(e.target.value)}
                inputMode="numeric"
                disabled={op === "NOT"}
                className="numeric h-11"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {OPS.map((item) => (
              <Button
                key={item}
                size="sm"
                variant={op === item ? "default" : "outline"}
                onClick={() => setOp(item)}
                className="min-h-11 rounded-xl"
              >
                {item === "SHL" ? "<<" : item === "SHR" ? ">>" : item}
              </Button>
            ))}
          </div>
          <div className="rounded-2xl bg-secondary/40 p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Result</p>
            <p className="numeric text-3xl font-bold text-primary" aria-live="polite">
              {bitwise ?? "—"}
            </p>
            {bitwise !== null ? (
              <ul className="numeric mt-2 space-y-0.5 text-xs text-muted-foreground">
                <li>BIN {(bitwise >>> 0).toString(2)}</li>
                <li>OCT {(bitwise >>> 0).toString(8)}</li>
                <li>HEX {(bitwise >>> 0).toString(16).toUpperCase()}</li>
              </ul>
            ) : null}
          </div>
          <Button
            variant="outline"
            onClick={() =>
              bitwise !== null &&
              add({ expression: `${a} ${op} ${op === "NOT" ? "" : b}`.trim(), result: String(bitwise), source: "programmer" })
            }
          >
            Save to history
          </Button>
        </Card>
      </div>
    </div>
  );
}
