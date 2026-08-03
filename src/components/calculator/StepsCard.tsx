import { useRef } from "react";
import { motion } from "motion/react";
import { Download, FileImage, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { exportPdf, exportPng } from "@/lib/export";
import type { Explanation } from "@/lib/math/explain";

/** Expandable card with the AI-style step-by-step working plus export actions. */
export function StepsCard({ explanation }: { explanation: Explanation | null }) {
  const ref = useRef<HTMLDivElement>(null);

  const handleExport = async (kind: "png" | "pdf") => {
    if (!ref.current) return;
    try {
      if (kind === "png") await exportPng(ref.current, "calci-pro-steps.png");
      else await exportPdf(ref.current, "calci-pro-steps.pdf");
      toast.success(`Exported as ${kind.toUpperCase()}`);
    } catch {
      toast.error("Export failed. Please try again.");
    }
  };

  if (!explanation) {
    return (
      <Card className="glass-panel rounded-3xl border-dashed p-6 text-sm text-muted-foreground">
        <Sparkles className="mb-2 size-4 text-primary" aria-hidden="true" />
        Solve something to see a full step-by-step explanation here.
      </Card>
    );
  }

  return (
    <Card className="glass-panel rounded-3xl p-0">
      <Accordion type="single" collapsible defaultValue="steps">
        <AccordionItem value="steps" className="border-none">
          <AccordionTrigger className="px-6 py-5 hover:no-underline">
            <span className="flex min-w-0 items-center gap-2 text-left">
              <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block font-display text-base font-semibold">Step-by-step explanation</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {explanation.expression} = {explanation.result}
                </span>
              </span>
            </span>
          </AccordionTrigger>
          <AccordionContent className="px-6 pb-6">
            <div ref={ref} className="rounded-2xl bg-secondary/40 p-4">
              <ol className="space-y-3">
                {explanation.steps.map((step, index) => (
                  <motion.li
                    key={`${step.title}-${index}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04, duration: 0.25 }}
                    className="flex gap-3"
                  >
                    <span className="numeric mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{step.title}</span>
                      <span className="numeric block text-sm text-muted-foreground">{step.detail}</span>
                    </span>
                  </motion.li>
                ))}
              </ol>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => handleExport("png")}>
                <FileImage aria-hidden="true" /> Export PNG
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleExport("pdf")}>
                <Download aria-hidden="true" /> Export PDF
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
