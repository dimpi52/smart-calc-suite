/** Converts loose natural-language speech into a math expression. */

const WORD_NUMBERS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};
const SCALES: Record<string, number> = { hundred: 100, thousand: 1000, lakh: 100000, million: 1000000, crore: 10000000 };

/** Turns "twenty five thousand" style word runs into digits. */
function wordsToNumbers(text: string): string {
  const tokens = text.split(" ");
  const out: string[] = [];
  let current: number | null = null;
  let total = 0;

  const flush = () => {
    if (current !== null || total) out.push(String(total + (current ?? 0)));
    current = null;
    total = 0;
  };

  for (const token of tokens) {
    if (token in WORD_NUMBERS) {
      current = (current ?? 0) + (WORD_NUMBERS[token] ?? 0);
    } else if (token in SCALES) {
      const scale = SCALES[token] ?? 1;
      if (scale === 100) current = (current ?? 1) * 100;
      else {
        total += (current ?? 1) * scale;
        current = null;
      }
    } else if (token === "point") {
      flush();
      out.push(".");
    } else {
      flush();
      out.push(token);
    }
  }
  flush();
  return out.join(" ").replace(/\s*\.\s*/g, ".");
}

const REPLACEMENTS: [RegExp, string][] = [
  [/\bwhat is\b|\bcalculate\b|\bplease\b|\bequals?\b|\bequal to\b|\bthe answer\b/g, ""],
  [/\bplus\b|\band\b|\badd(ed)?( to)?\b/g, "+"],
  [/\bminus\b|\bsubtract(ed)?( from)?\b|\bless\b/g, "-"],
  [/\b(multiplied by|times|multiply by|into|multiply)\b/g, "*"],
  [/\b(divided by|divide by|over|by)\b/g, "/"],
  [/\bsquare root of\b|\broot of\b|\bsquare root\b/g, "sqrt"],
  [/\bcube root of\b|\bcube root\b/g, "cbrt"],
  [/\b(\d+(?:\.\d+)?)\s*(squared|square)\b/g, "($1^2)"],
  [/\b(\d+(?:\.\d+)?)\s*cubed?\b/g, "($1^3)"],
  [/\b(raised to the power of|to the power of|power of|raise to|power)\b/g, "^"],
  [/\bfactorial of\b/g, "fact"],
  [/\bpercent of\b|\bpercentage of\b/g, "% of"],
  [/\bmodulo\b|\bmod\b|\bremainder of\b/g, " mod "],
  [/\blog of\b|\blog\b/g, "log"],
  [/\b(natural log of|natural log|ln of|ln)\b/g, "ln"],
  [/\b(sine of|sin of|sine|sin)\b/g, "sin"],
  [/\b(cosine of|cos of|cosine|cos)\b/g, "cos"],
  [/\b(tangent of|tan of|tangent|tan)\b/g, "tan"],
  [/\bpi\b/g, "pi"],
  [/\bopen bracket\b|\bopen parenthesis\b/g, "("],
  [/\bclose bracket\b|\bclose parenthesis\b/g, ")"],
  [/\bpoint\b/g, "."],
  [/\bx\b/g, "*"],
];

// Simple multi-language keyword bridges (Hindi / Telugu spoken math words).
const LOCALE_WORDS: [RegExp, string][] = [
  [/\bjod\b|\bplus karo\b|\baur\b/g, "+"],
  [/\bghata\b|\bminus karo\b/g, "-"],
  [/\bguna\b|\bgunaa\b/g, "*"],
  [/\bbhag\b|\bbhaag\b/g, "/"],
  [/\bvargamulam\b|\bvarga mulam\b/g, "sqrt"],
  [/\bkalipu\b/g, "+"],
  [/\bteesivey\b|\bteesi\b/g, "-"],
  [/\bhecchinchu\b/g, "*"],
  [/\bbhaaginchu\b/g, "/"],
];

export function speechToExpression(input: string): string {
  let text = ` ${input.toLowerCase().trim()} `.replace(/[?,!]/g, " ").replace(/\s+/g, " ");
  for (const [re, to] of LOCALE_WORDS) text = text.replace(re, to);
  text = wordsToNumbers(text.trim());
  text = ` ${text} `;
  for (const [re, to] of REPLACEMENTS) text = text.replace(re, to);

  // "20 % of 500" -> "20/100*500"
  text = text.replace(/(\d+(?:\.\d+)?)\s*%\s*of\s*/g, "$1/100*");
  // "fact 5" -> "5!"
  text = text.replace(/fact\s*(\d+)/g, "$1!");
  text = text
    .replace(/\bpercent\b/g, "%")
    .replace(/[^0-9+\-*/^().!%a-z]/g, "")
    .replace(/(sqrt|cbrt|log|ln|sin|cos|tan|asin|acos|atan)(\d)/g, "$1($2")
    .trim();

  // Auto-close brackets opened by the function fix above.
  const open = (text.match(/\(/g) ?? []).length;
  const close = (text.match(/\)/g) ?? []).length;
  return text + ")".repeat(Math.max(0, open - close));
}
