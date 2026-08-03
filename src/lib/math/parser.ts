/**
 * Tiny, dependency-free math expression parser + evaluator.
 * Produces an AST so we can both evaluate and explain step-by-step.
 */

export type AngleMode = "deg" | "rad";

export type Node =
  | { kind: "num"; value: number; raw: string }
  | { kind: "const"; name: "pi" | "e" }
  | { kind: "bin"; op: "+" | "-" | "*" | "/" | "^" | "mod"; left: Node; right: Node }
  | { kind: "neg"; arg: Node }
  | { kind: "post"; op: "!" | "%"; arg: Node }
  | { kind: "call"; name: FnName; arg: Node }
  | { kind: "group"; arg: Node };

export type FnName =
  | "sin"
  | "cos"
  | "tan"
  | "asin"
  | "acos"
  | "atan"
  | "log"
  | "ln"
  | "sqrt"
  | "cbrt"
  | "abs"
  | "exp"
  | "inv"
  | "pow10";

const FUNCTIONS: FnName[] = [
  "asin",
  "acos",
  "atan",
  "sin",
  "cos",
  "tan",
  "log",
  "ln",
  "sqrt",
  "cbrt",
  "abs",
  "exp",
  "inv",
  "pow10",
];

export class MathError extends Error {}

/** Normalizes pretty symbols typed by the keypad into parser-friendly tokens. */
export function normalize(input: string): string {
  return input
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/√/g, "sqrt")
    .replace(/∛/g, "cbrt")
    .replace(/π/g, "pi")
    .replace(/(^|[^a-z])e(?![a-z])/gi, (_m, p1: string) => `${p1}e`)
    .replace(/\s+/g, "")
    .toLowerCase();
}

interface Ctx {
  src: string;
  i: number;
}

function peek(c: Ctx): string {
  return c.src[c.i] ?? "";
}

export function parse(raw: string): Node {
  const src = normalize(raw);
  if (!src) throw new MathError("Please enter a valid expression.");
  const c: Ctx = { src, i: 0 };
  const node = parseExpr(c);
  if (c.i < c.src.length) throw new MathError("Please enter a valid expression.");
  return node;
}

function parseExpr(c: Ctx): Node {
  let left = parseTerm(c);
  for (;;) {
    const ch = peek(c);
    if (ch === "+" || ch === "-") {
      c.i++;
      const right = parseTerm(c);
      left = { kind: "bin", op: ch, left, right };
    } else break;
  }
  return left;
}

function parseTerm(c: Ctx): Node {
  let left = parseUnary(c);
  for (;;) {
    const ch = peek(c);
    if (ch === "*" || ch === "/") {
      c.i++;
      const right = parseUnary(c);
      left = { kind: "bin", op: ch, left, right };
    } else if (c.src.startsWith("mod", c.i)) {
      c.i += 3;
      const right = parseUnary(c);
      left = { kind: "bin", op: "mod", left, right };
    } else break;
  }
  return left;
}

function parseUnary(c: Ctx): Node {
  if (peek(c) === "-") {
    c.i++;
    return { kind: "neg", arg: parseUnary(c) };
  }
  if (peek(c) === "+") {
    c.i++;
    return parseUnary(c);
  }
  return parsePower(c);
}

function parsePower(c: Ctx): Node {
  const base = parsePostfix(c);
  if (peek(c) === "^") {
    c.i++;
    const exp = parseUnary(c); // right associative
    return { kind: "bin", op: "^", left: base, right: exp };
  }
  return base;
}

function parsePostfix(c: Ctx): Node {
  let node = parseAtom(c);
  for (;;) {
    const ch = peek(c);
    if (ch === "!" || ch === "%") {
      c.i++;
      node = { kind: "post", op: ch, arg: node };
    } else break;
  }
  return node;
}

function parseAtom(c: Ctx): Node {
  const ch = peek(c);
  if (ch === "(") {
    c.i++;
    const inner = parseExpr(c);
    if (peek(c) !== ")") throw new MathError("Missing a closing parenthesis.");
    c.i++;
    return { kind: "group", arg: inner };
  }
  if (/[0-9.]/.test(ch)) {
    const start = c.i;
    while (/[0-9.]/.test(peek(c))) c.i++;
    const raw = c.src.slice(start, c.i);
    const value = Number(raw);
    if (!Number.isFinite(value)) throw new MathError("Please enter a valid number.");
    return { kind: "num", value, raw };
  }
  for (const fn of FUNCTIONS) {
    if (c.src.startsWith(fn, c.i)) {
      c.i += fn.length;
      const arg = peek(c) === "(" ? parseAtom(c) : parsePostfix(c);
      return { kind: "call", name: fn, arg };
    }
  }
  if (c.src.startsWith("pi", c.i)) {
    c.i += 2;
    return { kind: "const", name: "pi" };
  }
  if (ch === "e") {
    c.i++;
    return { kind: "const", name: "e" };
  }
  throw new MathError("Please enter a valid expression.");
}

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) throw new MathError("Factorial needs a whole number ≥ 0.");
  if (n > 170) throw new MathError("That factorial is too large to compute.");
  let out = 1;
  for (let i = 2; i <= n; i++) out *= i;
  return out;
}

const toRad = (v: number, mode: AngleMode) => (mode === "deg" ? (v * Math.PI) / 180 : v);
const fromRad = (v: number, mode: AngleMode) => (mode === "deg" ? (v * 180) / Math.PI : v);

export function evaluate(node: Node, mode: AngleMode = "deg"): number {
  switch (node.kind) {
    case "num":
      return node.value;
    case "const":
      return node.name === "pi" ? Math.PI : Math.E;
    case "group":
      return evaluate(node.arg, mode);
    case "neg":
      return -evaluate(node.arg, mode);
    case "post": {
      const v = evaluate(node.arg, mode);
      return node.op === "!" ? factorial(v) : v / 100;
    }
    case "bin": {
      const a = evaluate(node.left, mode);
      const b = evaluate(node.right, mode);
      switch (node.op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "*":
          return a * b;
        case "/":
          if (b === 0) throw new MathError("Cannot divide by zero.");
          return a / b;
        case "mod":
          if (b === 0) throw new MathError("Cannot divide by zero.");
          return a % b;
        case "^":
          return Math.pow(a, b);
      }
      break;
    }
    case "call": {
      const v = evaluate(node.arg, mode);
      switch (node.name) {
        case "sin":
          return Math.sin(toRad(v, mode));
        case "cos":
          return Math.cos(toRad(v, mode));
        case "tan":
          return Math.tan(toRad(v, mode));
        case "asin":
          if (v < -1 || v > 1) throw new MathError("asin needs a value between -1 and 1.");
          return fromRad(Math.asin(v), mode);
        case "acos":
          if (v < -1 || v > 1) throw new MathError("acos needs a value between -1 and 1.");
          return fromRad(Math.acos(v), mode);
        case "atan":
          return fromRad(Math.atan(v), mode);
        case "log":
          if (v <= 0) throw new MathError("log needs a positive number.");
          return Math.log10(v);
        case "ln":
          if (v <= 0) throw new MathError("ln needs a positive number.");
          return Math.log(v);
        case "sqrt":
          if (v < 0) throw new MathError("Cannot take the square root of a negative number.");
          return Math.sqrt(v);
        case "cbrt":
          return Math.cbrt(v);
        case "abs":
          return Math.abs(v);
        case "exp":
          return Math.exp(v);
        case "inv":
          if (v === 0) throw new MathError("Cannot divide by zero.");
          return 1 / v;
        case "pow10":
          return Math.pow(10, v);
      }
    }
  }
  throw new MathError("Please enter a valid expression.");
}

/** Formats a result for display: trims float noise, uses exponent for extremes. */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) throw new MathError("The result is not a finite number.");
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e12 || abs < 1e-9) return value.toExponential(6).replace(/e([+-])(\d)$/, "e$10$2");
  const rounded = Number(value.toPrecision(12));
  return String(rounded);
}

export function compute(expression: string, mode: AngleMode = "deg"): number {
  return evaluate(parse(expression), mode);
}

/** Evaluate a single-variable function for graphing: f(x). */
export function makeFunction(expr: string, mode: AngleMode = "rad"): (x: number) => number {
  const src = normalize(expr).replace(/^y=/, "");
  const XVAR = /(?<![a-z])x(?![a-z])/g;
  parse(src.replace(XVAR, "(1)")); // validate shape early
  return (x: number) => {
    const substituted = src.replace(XVAR, `(${x})`);
    return evaluate(parse(substituted), mode);
  };
}
