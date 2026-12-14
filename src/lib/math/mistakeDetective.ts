type Polynomial = [number, number, number];

export type DetectiveResult =
  | {
      status: "correct";
      question: string;
      studentSteps: string[];
      completeSolution: string[];
    }
  | {
      status: "incorrect";
      question: string;
      studentSteps: string[];
      incorrectStepIndex: number;
      incorrectStep: string;
      whyWrong: string;
      correctStep: string;
      completeSolution: string[];
    }
  | { status: "unsupported"; question: string; studentSteps: string[]; message: string };

class UnsupportedMath extends Error {}

const ZERO: Polynomial = [0, 0, 0];
const EPSILON = 1e-9;

function close(a: number, b: number) {
  return Math.abs(a - b) <= EPSILON * Math.max(1, Math.abs(a), Math.abs(b));
}

function add(a: Polynomial, b: Polynomial, sign = 1): Polynomial {
  return [a[0] + sign * b[0], a[1] + sign * b[1], a[2] + sign * b[2]];
}

function multiply(a: Polynomial, b: Polynomial): Polynomial {
  const result = [...ZERO] as Polynomial;
  for (let i = 0; i <= 2; i++) {
    for (let j = 0; j <= 2; j++) {
      const product = a[i]! * b[j]!;
      if (Math.abs(product) < EPSILON) continue;
      if (i + j > 2) throw new UnsupportedMath("Only algebra through degree two is supported.");
      result[i + j] = result[i + j]! + product;
    }
  }
  return result;
}

function tokenize(source: string): string[] {
  const normalized = source
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .toLowerCase();
  const tokens: string[] = [];
  const tokenPattern = /(?:\d+(?:\.\d*)?|\.\d+)|x|[()+\-*/^]/gy;
  let cursor = 0;
  while (cursor < normalized.length) {
    if (/\s/.test(normalized[cursor]!)) {
      cursor++;
      continue;
    }
    tokenPattern.lastIndex = cursor;
    const match = tokenPattern.exec(normalized);
    if (!match) throw new UnsupportedMath(`Could not read “${normalized[cursor]}”. Use numbers, x, +, −, ×, ÷, ^, and parentheses.`);
    tokens.push(match[0]);
    cursor = tokenPattern.lastIndex;
  }
  const withImplicitProducts: string[] = [];
  for (const token of tokens) {
    const previous = withImplicitProducts.at(-1);
    const endsValue = previous !== undefined && (/^(?:\d|x)$/.test(previous) || previous === ")");
    const startsValue = /^(?:\d|x)$/.test(token) || token === "(";
    if (endsValue && startsValue) withImplicitProducts.push("*");
    withImplicitProducts.push(token);
  }
  return withImplicitProducts;
}

function parsePolynomial(source: string): Polynomial {
  const tokens = tokenize(source);
  if (!tokens.length) throw new UnsupportedMath("Enter a mathematical expression.");
  let cursor = 0;
  const peek = () => tokens[cursor] ?? "";

  const expression = (): Polynomial => {
    let value = term();
    while (peek() === "+" || peek() === "-") {
      const operator = tokens[cursor++]!;
      value = add(value, term(), operator === "+" ? 1 : -1);
    }
    return value;
  };

  const term = (): Polynomial => {
    let value = unary();
    while (peek() === "*" || peek() === "/") {
      const operator = tokens[cursor++]!;
      const right = unary();
      if (operator === "*") value = multiply(value, right);
      else {
        if (!isConstant(right)) throw new UnsupportedMath("Division by an expression containing x is not supported.");
        if (close(right[0], 0)) throw new UnsupportedMath("Division by zero is not defined.");
        value = [value[0] / right[0], value[1] / right[0], value[2] / right[0]];
      }
    }
    return value;
  };

  const unary = (): Polynomial => {
    if (peek() === "+") {
      cursor++;
      return unary();
    }
    if (peek() === "-") {
      cursor++;
      return unary().map((coefficient) => -coefficient) as Polynomial;
    }
    return power();
  };

  const power = (): Polynomial => {
    const base = atom();
    if (peek() !== "^") return base;
    cursor++;
    let sign = 1;
    if (peek() === "-") {
      sign = -1;
      cursor++;
    } else if (peek() === "+") cursor++;
    const exponentToken = tokens[cursor++];
    if (!exponentToken || !/^\d+$/.test(exponentToken))
      throw new UnsupportedMath("Use a whole-number exponent from zero to two.");
    const exponent = sign * Number(exponentToken);
    if (exponent < 0 || exponent > 2)
      throw new UnsupportedMath("Only powers zero, one, and two are supported.");
    if (exponent === 0) return [1, 0, 0];
    if (exponent === 1) return base;
    return multiply(base, base);
  };

  const atom = (): Polynomial => {
    const token = tokens[cursor++];
    if (token === "(") {
      const value = expression();
      if (tokens[cursor++] !== ")") throw new UnsupportedMath("A parenthesis is missing its closing pair.");
      return value;
    }
    if (token === "x") return [0, 1, 0];
    if (token && /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) return [Number(token), 0, 0];
    throw new UnsupportedMath("Expected a number, x, or a parenthesized expression.");
  };

  const result = expression();
  if (cursor < tokens.length) throw new UnsupportedMath(`Unexpected “${tokens[cursor]}”.`);
  return result;
}

function isConstant(value: Polynomial) {
  return close(value[1], 0) && close(value[2], 0);
}

function splitEquation(line: string): [string, string] | null {
  let depth = 0;
  let equalIndex = -1;
  for (let index = 0; index < line.length; index++) {
    if (line[index] === "(") depth++;
    if (line[index] === ")") depth--;
    if (line[index] === "=" && depth === 0) {
      if (equalIndex !== -1) throw new UnsupportedMath("Use one equals sign per step.");
      equalIndex = index;
    }
  }
  return equalIndex === -1
    ? null
    : [line.slice(0, equalIndex).trim(), line.slice(equalIndex + 1).trim()];
}

function formatNumber(value: number) {
  if (close(value, 0)) return "0";
  return String(Number(value.toPrecision(10)));
}

function formatPolynomial(value: Polynomial) {
  const terms: string[] = [];
  for (let power = 2; power >= 0; power--) {
    const coefficient = value[power]!;
    if (close(coefficient, 0)) continue;
    const abs = Math.abs(coefficient);
    const factor = power === 0 ? formatNumber(abs) : close(abs, 1) ? "" : formatNumber(abs);
    const variable = power === 2 ? "x²" : power === 1 ? "x" : "";
    const body = `${factor}${variable}` || "0";
    if (!terms.length) terms.push(coefficient < 0 ? `-${body}` : body);
    else terms.push(`${coefficient < 0 ? "-" : "+"} ${body}`);
  }
  return terms.join(" ") || "0";
}

function relation(left: Polynomial, right: Polynomial): Polynomial {
  return add(left, right, -1);
}

function sameRelation(a: Polynomial, b: Polynomial) {
  let pivot = 0;
  while (pivot < 3 && close(a[pivot]!, 0) && close(b[pivot]!, 0)) pivot++;
  if (pivot === 3) return true;
  if (close(a[pivot]!, 0) || close(b[pivot]!, 0)) return false;
  const ratio = a[pivot]! / b[pivot]!;
  return a.every((coefficient, index) => close(coefficient, ratio * b[index]!));
}

function samePolynomial(a: Polynomial, b: Polynomial) {
  return a.every((coefficient, index) => close(coefficient, b[index]!));
}

function parseQuestion(question: string) {
  const normalized = question.replace(/^\s*(?:solve|simplify|calculate)\s*:?\s*/i, "").trim();
  const equation = splitEquation(normalized);
  if (!equation) {
    const value = parsePolynomial(normalized);
    if (!isConstant(value)) {
      return {
        kind: "simplification" as const,
        value,
        solution: [normalized, `Combine like terms: ${formatPolynomial(value)}`],
      };
    }
    return { kind: "arithmetic" as const, value: value[0], solution: [normalized, `= ${formatNumber(value[0])}`] };
  }
  const left = parsePolynomial(equation[0]);
  const right = parsePolynomial(equation[1]);
  const difference = relation(left, right);
  if (close(difference[2], 0) && close(difference[1], 0)) {
    if (close(difference[0], 0)) throw new UnsupportedMath("This equation is true for every x, so it has no single solution to check.");
    throw new UnsupportedMath("This equation has no solution because its two sides are unequal constants.");
  }

  const completeSolution: string[] = [`Original equation: ${normalized}`];
  if (close(difference[2], 0)) {
    const coefficient = difference[1];
    const constant = difference[0];
    const rhs = -constant;
    const answer = rhs / coefficient;
    completeSolution.push(
      `Collect like terms: ${formatNumber(coefficient)}x = ${formatNumber(rhs)}`,
      `Divide both sides by ${formatNumber(coefficient)}: x = ${formatNumber(answer)}`,
      `Check: substitute x = ${formatNumber(answer)} into the original equation.`,
      `Answer: x = ${formatNumber(answer)}`,
    );
    return { kind: "equation" as const, relation: difference, degree: 1 as const, roots: [answer], solution: completeSolution };
  }

  const [constant, linear, quadratic] = difference;
  const discriminant = linear * linear - 4 * quadratic * constant;
  if (discriminant < -EPSILON)
    throw new UnsupportedMath("This quadratic has no real roots; complex-number solutions are not supported.");
  const sqrtDiscriminant = Math.sqrt(Math.max(0, discriminant));
  const first = (-linear + sqrtDiscriminant) / (2 * quadratic);
  const second = (-linear - sqrtDiscriminant) / (2 * quadratic);
  completeSolution.push(
    `Write in standard form: ${formatPolynomial(difference)} = 0`,
    `Identify a = ${formatNumber(quadratic)}, b = ${formatNumber(linear)}, and c = ${formatNumber(constant)}.`,
    `Calculate the discriminant: b² − 4ac = ${formatNumber(discriminant)}.`,
    `Use x = (−b ± √(b² − 4ac)) / 2a.`,
    `Answer: x = ${formatNumber(first)}${close(first, second) ? "" : ` or x = ${formatNumber(second)}`}`,
  );
  return {
    kind: "equation" as const,
    relation: difference,
    degree: 2 as const,
    roots: close(first, second) ? [first] : [first, second],
    solution: completeSolution,
  };
}

function inspectStudentSteps(question: ReturnType<typeof parseQuestion>, steps: string[]) {
  let previousRelation = question.kind === "equation" ? question.relation : null;
  for (let index = 0; index < steps.length; index++) {
    const step = steps[index]!;
    if (question.kind === "equation" && question.degree === 2 && index === steps.length - 1 && /\bor\b/i.test(step)) {
      const roots = parseRootList(step);
      if (roots && roots.length === question.roots.length && roots.every((root) => question.roots.some((expected) => close(root, expected))))
        continue;
      return { index, reason: "The final quadratic roots do not match the roots of the original equation." };
    }
    let equality: [string, string] | null;
    try {
      equality = splitEquation(step);
      if (equality) {
        const left = parsePolynomial(equality[0]);
        const right = parsePolynomial(equality[1]);
        if (isConstant(left) && isConstant(right)) {
          if (!close(left[0], right[0])) {
            return { index, reason: `${formatNumber(left[0])} does not equal ${formatNumber(right[0])}.` };
          }
          if (question.kind === "equation")
            throw new UnsupportedMath("A numeric equality alone does not show how the variable was solved. Keep the equation in x on each line.");
          if (question.kind === "simplification" && !samePolynomial(left, right))
            return { index, reason: "The two sides do not simplify to the same algebraic expression." };
          continue;
        }
        if (question.kind === "simplification") {
          if (!samePolynomial(left, right))
            return { index, reason: "The two sides do not represent the same polynomial." };
          continue;
        }
        const currentRelation = relation(left, right);
        if (!previousRelation || !sameRelation(previousRelation, currentRelation)) {
          return {
            index,
            reason: index === 0
              ? "This step does not preserve the solutions of the original equation."
              : "This step changes the equation's solution set from the previous valid step.",
          };
        }
        previousRelation = currentRelation;
        continue;
      }

      const expression = parsePolynomial(step);
      if (question.kind === "simplification") {
        if (!samePolynomial(expression, question.value))
          return { index, reason: `This expression simplifies to ${formatPolynomial(expression)}, not ${formatPolynomial(question.value)}.` };
        continue;
      }
      if (!isConstant(expression))
        throw new UnsupportedMath("Write an equation with an equals sign so the algebra step can be checked.");
      if (question.kind === "equation")
        throw new UnsupportedMath("A standalone number cannot be compared with an equation step. Write the equation with an equals sign.");
      if (!close(expression[0], question.value))
        return { index, reason: `This gives ${formatNumber(expression[0])}, but the original question evaluates to ${formatNumber(question.value)}.` };
    } catch (error) {
      if (error instanceof UnsupportedMath) throw new UnsupportedMath(`Step ${index + 1}: ${error.message}`);
      throw error;
    }
  }
  if (question.kind === "arithmetic") {
    const finalStep = steps.at(-1)!;
    const finalEquality = splitEquation(finalStep);
    const finalLeft = parsePolynomial(finalEquality ? finalEquality[0] : finalStep);
    const finalRight = finalEquality ? parsePolynomial(finalEquality[1]) : finalLeft;
    if (!isConstant(finalLeft) || !isConstant(finalRight))
      throw new UnsupportedMath("The final arithmetic step must evaluate to a number.");
    if (!close(finalLeft[0], question.value) || !close(finalRight[0], question.value)) {
      return {
        index: steps.length - 1,
        reason: `The last step should reach ${formatNumber(question.value)}, the value of the original question.`,
      };
    }
  }
  if (question.kind === "equation") {
    const finalStep = steps.at(-1)!;
    if (question.degree === 2 && question.roots.length === 2) {
      // The final two-root line was checked before ordinary single-equation parsing.
      return null;
    }
    const equality = splitEquation(finalStep);
    if (!equality) throw new UnsupportedMath("The final step must show the value of x.");
    const left = parsePolynomial(equality[0]);
    const right = parsePolynomial(equality[1]);
    if (!samePolynomial(left, [0, 1, 0]) || !isConstant(right) || !question.roots.some((root) => close(root, right[0])))
      throw new UnsupportedMath("The algebra is equivalent so far, but the final step must isolate x at a correct solution.");
    if (question.degree === 2 && question.roots.length === 2)
      throw new UnsupportedMath("Show both roots of the quadratic in the final step, joined with “or”.");
  }
  if (question.kind === "simplification") {
    const finalStep = steps.at(-1)!;
    const equality = splitEquation(finalStep);
    const finalValue = parsePolynomial(equality ? equality[1] : finalStep);
    if (!samePolynomial(finalValue, question.value))
      throw new UnsupportedMath("The simplification is equivalent so far, but the last step must show the reduced expression.");
  }
  return null;
}

function parseRootList(source: string): number[] | null {
  const value = source.replace(/^\s*(?:answer\s*:\s*)?/i, "");
  const roots: number[] = [];
  for (const item of value.split(/\s+or\s+/i)) {
    const equality = splitEquation(item);
    if (!equality) return null;
    const left = parsePolynomial(equality[0]);
    const right = parsePolynomial(equality[1]);
    if (!samePolynomial(left, [0, 1, 0]) || !isConstant(right)) return null;
    roots.push(right[0]);
  }
  return roots;
}

export function checkStudentSolution(questionText: string, solutionText: string): DetectiveResult {
  const question = questionText.trim();
  const studentSteps = solutionText.split(/\r?\n/).map((step) => step.trim()).filter(Boolean);
  if (!question) return { status: "unsupported", question, studentSteps, message: "Enter a question first." };
  if (!studentSteps.length) return { status: "unsupported", question, studentSteps, message: "Enter your solution one step per line." };

  try {
    const parsedQuestion = parseQuestion(question);
    const mistake = inspectStudentSteps(parsedQuestion, studentSteps);
    if (!mistake) return { status: "correct", question, studentSteps, completeSolution: parsedQuestion.solution };
    const correctStep = parsedQuestion.kind === "arithmetic"
      ? parsedQuestion.solution.at(-1)!
      : mistake.index === 0
        ? parsedQuestion.solution[0]!
        : parsedQuestion.solution[Math.min(mistake.index, parsedQuestion.solution.length - 1)]!;
    return {
      status: "incorrect",
      question,
      studentSteps,
      incorrectStepIndex: mistake.index,
      incorrectStep: studentSteps[mistake.index]!,
      whyWrong: mistake.reason,
      correctStep,
      completeSolution: parsedQuestion.solution,
    };
  } catch (error) {
    return {
      status: "unsupported",
      question,
      studentSteps,
      message: error instanceof Error ? error.message : "This question could not be verified.",
    };
  }
}
