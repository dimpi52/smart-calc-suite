import { evaluate, formatNumber, MathError, parse, type AngleMode, type Node } from "./parser";

export interface Step {
  title: string;
  detail: string;
}

const label = (n: Node): string => {
  switch (n.kind) {
    case "num":
      return n.raw;
    case "const":
      return n.name === "pi" ? "π" : "e";
    case "group":
      return `(${label(n.arg)})`;
    case "neg":
      return `-${label(n.arg)}`;
    case "post":
      return `${label(n.arg)}${n.op}`;
    case "call":
      return `${n.name}(${label(n.arg)})`;
    case "bin":
      return `${label(n.left)} ${n.op === "mod" ? "mod" : n.op} ${label(n.right)}`;
  }
};

/** Breaks a multiplication into place-value parts, e.g. 125 × 16. */
function decomposeMultiply(a: number, b: number): Step[] {
  if (!Number.isInteger(a) || !Number.isInteger(b) || Math.abs(b) < 10 || Math.abs(b) > 9999) {
    return [];
  }
  const digits = String(Math.abs(b)).split("");
  const sign = b < 0 ? -1 : 1;
  const steps: Step[] = [];
  let running = 0;
  digits.forEach((d, idx) => {
    const place = Math.pow(10, digits.length - 1 - idx);
    const part = Number(d) * place;
    if (part === 0) return;
    const value = a * part * sign;
    running += value;
    steps.push({
      title: `${formatNumber(a)} × ${formatNumber(part * sign)}`,
      detail: `= ${formatNumber(value)}`,
    });
  });
  if (steps.length > 1) {
    steps.push({
      title: "Add the partial products",
      detail: `${steps
        .slice(0, -0 || steps.length)
        .map((s) => s.detail.replace("= ", ""))
        .join(" + ")} = ${formatNumber(running)}`,
    });
  }
  return steps;
}

function walk(node: Node, mode: AngleMode, steps: Step[]): number {
  switch (node.kind) {
    case "num":
      return node.value;
    case "const":
      return evaluate(node, mode);
    case "group":
      return walk(node.arg, mode, steps);
    case "neg": {
      const v = walk(node.arg, mode, steps);
      return -v;
    }
    case "post": {
      const v = walk(node.arg, mode, steps);
      const out = evaluate(node, mode);
      steps.push(
        node.op === "!"
          ? { title: `Factorial of ${formatNumber(v)}`, detail: `Multiply 1 × 2 × … × ${formatNumber(v)} = ${formatNumber(out)}` }
          : { title: `${formatNumber(v)} percent`, detail: `${formatNumber(v)} ÷ 100 = ${formatNumber(out)}` },
      );
      return out;
    }
    case "call": {
      const v = walk(node.arg, mode, steps);
      const out = evaluate(node, mode);
      const unit = ["sin", "cos", "tan"].includes(node.name) && mode === "deg" ? "°" : "";
      steps.push({
        title: `Apply ${node.name} to ${formatNumber(v)}${unit}`,
        detail: `${node.name}(${formatNumber(v)}${unit}) = ${formatNumber(out)}`,
      });
      return out;
    }
    case "bin": {
      const a = walk(node.left, mode, steps);
      const b = walk(node.right, mode, steps);
      const out = evaluate(
        { kind: "bin", op: node.op, left: { kind: "num", value: a, raw: String(a) }, right: { kind: "num", value: b, raw: String(b) } },
        mode,
      );
      const symbol = { "+": "+", "-": "−", "*": "×", "/": "÷", "^": "^", mod: "mod" }[node.op];
      if (node.op === "*") {
        const parts = decomposeMultiply(a, b);
        if (parts.length) {
          steps.push({ title: `Split ${formatNumber(b)} by place value`, detail: `to multiply ${formatNumber(a)} in easier chunks` });
          steps.push(...parts);
          return out;
        }
      }
      if (node.op === "^") {
        steps.push({
          title: `Raise ${formatNumber(a)} to the power ${formatNumber(b)}`,
          detail: Number.isInteger(b) && b > 1 && b <= 6
            ? `${Array.from({ length: b }, () => formatNumber(a)).join(" × ")} = ${formatNumber(out)}`
            : `= ${formatNumber(out)}`,
        });
        return out;
      }
      steps.push({
        title: `${formatNumber(a)} ${symbol} ${formatNumber(b)}`,
        detail: `= ${formatNumber(out)}`,
      });
      return out;
    }
  }
}

export interface Explanation {
  expression: string;
  result: string;
  steps: Step[];
}

/** Builds a human-readable, ordered explanation of how an expression is solved. */
export function explain(expression: string, mode: AngleMode = "deg"): Explanation {
  const tree = parse(expression);
  const steps: Step[] = [
    { title: "Read the expression", detail: label(tree) },
    { title: "Order of operations", detail: "Brackets → powers → × ÷ → + −" },
  ];
  const result = walk(tree, mode, steps);
  if (!Number.isFinite(result)) throw new MathError("The result is not a finite number.");
  steps.push({ title: "Final answer", detail: formatNumber(result) });
  return { expression, result: formatNumber(result), steps };
}
