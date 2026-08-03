import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useSettings } from "@/context/SettingsContext";
import type { HistoryEntry } from "@/types";

interface HistoryApi {
  entries: HistoryEntry[];
  add: (entry: Omit<HistoryEntry, "id" | "timestamp">) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const HistoryContext = createContext<HistoryApi | null>(null);

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useLocalStorage<HistoryEntry[]>("calcipro.history", []);
  const { settings } = useSettings();

  const add = useCallback<HistoryApi["add"]>(
    (entry) => {
      if (!settings.saveHistory) return;
      setEntries((prev) =>
        [{ ...entry, id: crypto.randomUUID(), timestamp: Date.now() }, ...prev].slice(0, settings.historyLimit),
      );
    },
    [setEntries, settings.saveHistory, settings.historyLimit],
  );

  const api = useMemo<HistoryApi>(
    () => ({
      entries,
      add,
      remove: (id) => setEntries((prev) => prev.filter((e) => e.id !== id)),
      clear: () => setEntries([]),
    }),
    [entries, add, setEntries],
  );

  return <HistoryContext.Provider value={api}>{children}</HistoryContext.Provider>;
}

export function useHistory(): HistoryApi {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error("useHistory must be used inside HistoryProvider");
  return ctx;
}
