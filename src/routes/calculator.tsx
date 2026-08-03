import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/PageHeader";
import { CalculatorPanel } from "@/components/calculator/CalculatorPanel";
import { StepsCard } from "@/components/calculator/StepsCard";
import { useCalculator } from "@/hooks/useCalculator";

export const Route = createFileRoute("/calculator")({
  head: () => ({
    meta: [
      { title: "Scientific Calculator — Calci Pro" },
      {
        name: "description",
        content:
          "Full scientific calculator with trigonometry, logs, powers, factorials and keyboard shortcuts.",
      },
      { property: "og:title", content: "Scientific Calculator — Calci Pro" },
      {
        property: "og:description",
        content: "Solve scientific expressions with instant preview and step-by-step working.",
      },
    ],
  }),
  component: CalculatorPage,
});

function CalculatorPage() {
  const calc = useCalculator({ bindKeyboard: true });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Scientific Calculator"
        description="Type, tap or use your keyboard — every answer comes with working."
      />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <CalculatorPanel calc={calc} />
        <StepsCard explanation={calc.explanation} />
      </div>
    </div>
  );
}
