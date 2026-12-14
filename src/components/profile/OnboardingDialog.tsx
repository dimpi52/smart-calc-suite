import { useState } from "react";
import { Calculator } from "lucide-react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { isValidName, useProfile } from "@/context/ProfileContext";

export function OnboardingDialog() {
  const { profile, ready, completeOnboarding } = useProfile();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const open = ready && !profile.onboarded;

  const continueOnboarding = () => {
    if (!isValidName(name)) {
      setError("Please enter a name between 2 and 30 characters.");
      return;
    }
    completeOnboarding(name);
  };

  return (
    <Dialog open={open}>
      <DialogContent
        className="glass-panel w-[calc(100%-2rem)] max-w-sm rounded-3xl border-border/70 p-6 shadow-[var(--shadow-glow)] sm:p-7 [&>button]:hidden"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => event.preventDefault()}
      >
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
        >
          <DialogHeader className="text-center sm:text-center">
            <span className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary shadow-[var(--shadow-glow)]">
              <Calculator className="size-6" aria-hidden="true" />
            </span>
            <DialogTitle className="font-display text-2xl font-extrabold tracking-tight">
              Welcome to Calci Pro
            </DialogTitle>
          </DialogHeader>
          <div className="mt-6 space-y-2">
            <DialogDescription className="text-base font-medium text-foreground">
              What&apos;s your name?
            </DialogDescription>
            <Input
              id="onboarding-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") continueOnboarding();
              }}
              placeholder="Enter your name"
              autoFocus
              maxLength={60}
              className="h-11 rounded-xl bg-secondary/40 px-4"
              aria-invalid={Boolean(error)}
            />
            {error ? <p className="text-xs font-medium text-destructive">{error}</p> : null}
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => completeOnboarding()}>
              Skip
            </Button>
            <Button onClick={continueOnboarding}>Continue</Button>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
