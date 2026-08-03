import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export type KeyKind = "digit" | "op" | "fn" | "equals" | "danger";

export interface KeyDef {
  label: string;
  aria: string;
  kind: KeyKind;
  onPress: () => void;
  wide?: boolean;
}

const KIND_CLASSES: Record<KeyKind, string> = {
  digit: "bg-surface text-foreground hover:bg-accent",
  op: "bg-secondary text-secondary-foreground hover:bg-accent",
  fn: "bg-primary/10 text-primary hover:bg-primary/20",
  equals: "bg-primary text-primary-foreground hover:brightness-110 shadow-[var(--shadow-glow)]",
  danger: "bg-destructive/12 text-destructive hover:bg-destructive/20",
};

export function CalcKey({ def }: { def: KeyDef }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 26 }}
      onClick={def.onPress}
      aria-label={def.aria}
      className={cn(
        "numeric flex min-h-11 items-center justify-center rounded-2xl border border-border/70 px-2 py-3 text-base font-medium transition-colors",
        KIND_CLASSES[def.kind],
        def.wide && "col-span-2",
      )}
    >
      {def.label}
    </motion.button>
  );
}
