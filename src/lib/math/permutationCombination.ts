export type PnCMode = "permutation" | "combination";

export interface SolutionStep {
  title: string;
  content: string[];
}

export interface PnCSolution {
  mode: PnCMode;
  n: number;
  r: number;
  result: bigint;
  steps: SolutionStep[];
}

export function factorial(value: number): bigint {
  let result = 1n;
  for (let current = 2; current <= value; current += 1) result *= BigInt(current);
  return result;
}

export function calculatePermutation(n: number, r: number): bigint {
  let result = 1n;
  for (let current = 0; current < r; current += 1) result *= BigInt(n - current);
  return result;
}

export function calculateCombination(n: number, r: number): bigint {
  const picks = Math.min(r, n - r);
  let result = 1n;
  for (let current = 1; current <= picks; current += 1) {
    result = (result * BigInt(n - picks + current)) / BigInt(current);
  }
  return result;
}

function factorialExpansion(value: number): string {
  if (value === 0 || value === 1) return "1";
  return Array.from({ length: value }, (_, index) => String(value - index)).join(" × ");
}

function fallingFactors(n: number, r: number): string {
  return r === 0 ? "1" : Array.from({ length: r }, (_, index) => String(n - index)).join(" × ");
}

export function generatePermutationSteps(n: number, r: number): SolutionStep[] {
  const result = calculatePermutation(n, r);
  const difference = n - r;
  const factors = fallingFactors(n, r);
  return [
    { title: "Given values", content: [`n = ${n}`, `r = ${r}`] },
    {
      title: "Formula",
      content: [
        "nP r = n! / (n − r)!",
        "A permutation is appropriate because the order of selected items matters.",
      ],
    },
    { title: "Substitute values", content: [`${n}P${r} = ${n}! / (${n} − ${r})!`] },
    { title: "Simplify", content: [`${n}P${r} = ${n}! / ${difference}!`] },
    {
      title: "Expand factorials",
      content: [
        `${n}! = ${factorialExpansion(n)}`,
        `${difference}! = ${factorialExpansion(difference)}`,
      ],
    },
    {
      title: "Cancel common factors",
      content: [`${n}P${r} = (${n}! / ${difference}!)`, `${n}P${r} = ${factors}`],
    },
    { title: "Calculate", content: [`${factors} = ${result}`] },
    { title: "Final answer", content: [`${n}P${r} = ${result}`] },
    {
      title: "Concept explanation",
      content: [
        "Permutation is used when order matters. For example, AB and BA are different arrangements.",
      ],
    },
  ];
}

export function generateCombinationSteps(n: number, r: number): SolutionStep[] {
  const result = calculateCombination(n, r);
  const difference = n - r;
  return [
    { title: "Given values", content: [`n = ${n}`, `r = ${r}`] },
    {
      title: "Formula",
      content: [
        "nC r = n! / [r! × (n − r)!]",
        "A combination is appropriate because the order of selected items does not matter.",
      ],
    },
    { title: "Substitute values", content: [`${n}C${r} = ${n}! / [${r}! × (${n} − ${r})!]`] },
    { title: "Simplify", content: [`${n}C${r} = ${n}! / (${r}! × ${difference}!)`] },
    {
      title: "Expand factorials",
      content: [
        `${n}! = ${factorialExpansion(n)}`,
        `${r}! = ${factorialExpansion(r)}`,
        `${difference}! = ${factorialExpansion(difference)}`,
      ],
    },
    {
      title: "Substitute expanded values",
      content: [
        `${n}C${r} = (${factorialExpansion(n)}) / [(${factorialExpansion(r)}) × (${factorialExpansion(difference)})]`,
      ],
    },
    { title: "Simplify", content: [`${n}C${r} = ${result}`] },
    { title: "Final answer", content: [`${n}C${r} = ${result}`] },
    {
      title: "Concept explanation",
      content: [
        "Combination is used when order does not matter. Selecting A and B is the same as selecting B and A.",
      ],
    },
  ];
}

export function generatePnCSolution(mode: PnCMode, n: number, r: number): PnCSolution {
  return {
    mode,
    n,
    r,
    result: mode === "permutation" ? calculatePermutation(n, r) : calculateCombination(n, r),
    steps: mode === "permutation" ? generatePermutationSteps(n, r) : generateCombinationSteps(n, r),
  };
}
