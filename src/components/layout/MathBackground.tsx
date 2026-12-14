const SYMBOLS = [
  "√625",
  "πr²",
  "x² + 5x + 6 = 0",
  "a² + b² = c²",
  "∫x² dx",
  "E = mc²",
  "F = ma",
  "V = IR",
  "nPr",
  "nCr",
  "10P3",
  "10C3",
  "sin(30°)",
  "cos(60°)",
  "tan(45°)",
  "f(x) = x²",
  "lim x→0",
  "Σx",
  "5! = 120",
  "2x + 5 = 15",
  "101101₂",
  "0xFF",
  "P = VI",
  "P = I²R",
  "P = V²/R",
  "π",
  "∞",
  "√",
  "∑",
  "∫",
  "Δ",
  "θ",
  "%",
  "x²",
  "x³",
  "xⁿ",
  "log",
  "ln",
  "sin",
  "cos",
  "tan",
  "n!",
  "Σ",
  "Ω",
  "μ",
  "σ",
  "±",
  "≈",
  "≠",
  "≤",
  "≥",
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "−",
  "×",
  "÷",
  "=",
  "%",
  "x + y = z",
] as const;

/** Static decoration keeps the mathematical canvas free of render work and layout shifts. */
export function MathBackground() {
  return (
    <div className="math-background" aria-hidden="true">
      {SYMBOLS.map((symbol, index) => (
        <span
          key={`${symbol}-${index}`}
          className={`math-background__symbol math-background__symbol--${index + 1}`}
        >
          {symbol}
        </span>
      ))}
    </div>
  );
}
