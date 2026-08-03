import { AlertCircle, Delete, Eraser } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CalcKey, type KeyDef } from "@/components/calculator/CalcKey";
import { useSettings } from "@/context/SettingsContext";
import type { useCalculator } from "@/hooks/useCalculator";

type Calc = ReturnType<typeof useCalculator>;

/** Display + full scientific keypad. */
export function CalculatorPanel({ calc }: { calc: Calc }) {
  const { settings, setAngleMode } = useSettings();

  const key = (label: string, aria: string, kind: KeyDef["kind"], token: string): KeyDef => ({
    label,
    aria,
    kind,
    onPress: () => calc.insert(token),
  });

  const scientific: KeyDef[] = [
    key("x²", "square", "fn", "^2"),
    key("x³", "cube", "fn", "^3"),
    key("xʸ", "power", "fn", "^"),
    key("√", "square root", "fn", "sqrt("),
    key("∛", "cube root", "fn", "cbrt("),
    key("1/x", "reciprocal", "fn", "inv("),
    key("n!", "factorial", "fn", "!"),
    key("|x|", "absolute value", "fn", "abs("),
    key("log", "log base ten", "fn", "log("),
    key("ln", "natural log", "fn", "ln("),
    key("eˣ", "e to the power x", "fn", "exp("),
    key("10ˣ", "ten to the power x", "fn", "pow10("),
    key("sin", "sine", "fn", "sin("),
    key("cos", "cosine", "fn", "cos("),
    key("tan", "tangent", "fn", "tan("),
    key("asin", "inverse sine", "fn", "asin("),
    key("acos", "inverse cosine", "fn", "acos("),
    key("atan", "inverse tangent", "fn", "atan("),
    key("π", "pi", "fn", "pi"),
    key("e", "Euler's number", "fn", "e"),
    key("mod", "modulo", "fn", "mod"),
  ];

  const main: KeyDef[] = [
    { label: "AC", aria: "clear all", kind: "danger", onPress: calc.clear },
    { label: "DEL", aria: "delete last character", kind: "danger", onPress: calc.backspace },
    key("(", "open parenthesis", "op", "("),
    key(")", "close parenthesis", "op", ")"),
    key("7", "seven", "digit", "7"),
    key("8", "eight", "digit", "8"),
    key("9", "nine", "digit", "9"),
    key("÷", "divide", "op", "/"),
    key("4", "four", "digit", "4"),
    key("5", "five", "digit", "5"),
    key("6", "six", "digit", "6"),
    key("×", "multiply", "op", "*"),
    key("1", "one", "digit", "1"),
    key("2", "two", "digit", "2"),
    key("3", "three", "digit", "3"),
    key("−", "subtract", "op", "-"),
    key("0", "zero", "digit", "0"),
    key(".", "decimal point", "digit", "."),
    key("%", "percent", "op", "%"),
    key("+", "add", "op", "+"),
    { label: "±", aria: "toggle positive or negative", kind: "op", onPress: calc.toggleSign },
    { label: "ANS", aria: "use previous answer", kind: "op", onPress: calc.useResult },
    { label: "=", aria: "equals", kind: "equals", onPress: calc.evaluateNow, wide: true },
  ];

  return (
    <div className="space-y-4">
      <Card className="glass-panel overflow-hidden rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="secondary" className="rounded-full">
            {settings.angleMode === "deg" ? "Degrees" : "Radians"}
          </Badge>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={settings.angleMode === "deg" ? "default" : "ghost"}
              onClick={() => setAngleMode("deg")}
            >
              DEG
            </Button>
            <Button
              size="sm"
              variant={settings.angleMode === "rad" ? "default" : "ghost"}
              onClick={() => setAngleMode("rad")}
            >
              RAD
            </Button>
          </div>
        </div>

        <div className="mt-5 text-right">
          <input
            value={calc.expression}
            onChange={(event) => calc.setExpression(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") calc.evaluateNow();
            }}
            placeholder="0"
            aria-label="Expression"
            inputMode="text"
            className="numeric w-full bg-transparent text-right text-2xl font-semibold outline-none placeholder:text-muted-foreground sm:text-3xl"
          />
          <p className="numeric mt-2 min-h-9 text-3xl font-bold text-primary sm:text-4xl" aria-live="polite">
            {calc.result || (calc.preview ? `= ${calc.preview}` : "")}
          </p>
        </div>

        {calc.error ? (
          <p
            role="alert"
            className="mt-3 flex items-center justify-end gap-2 text-sm font-medium text-destructive"
          >
            <AlertCircle className="size-4" aria-hidden="true" /> {calc.error}
          </p>
        ) : null}
      </Card>

      <Card className="glass-panel rounded-3xl p-4 sm:p-5">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
          {scientific.map((def) => (
            <CalcKey key={def.aria} def={def} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {main.map((def) => (
            <CalcKey key={def.aria} def={def} />
          ))}
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Eraser className="size-3.5" aria-hidden="true" /> Keyboard: numbers, + − * / ^ ( ) work directly ·
          <Delete className="size-3.5" aria-hidden="true" /> Backspace deletes · Enter solves · Esc clears
        </p>
      </Card>
    </div>
  );
}
