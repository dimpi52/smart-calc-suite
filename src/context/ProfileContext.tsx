import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { useLocalStorage } from "@/hooks/useLocalStorage";

interface Profile {
  name: string;
  onboarded: boolean;
}

interface ProfileApi {
  profile: Profile;
  ready: boolean;
  completedThisSession: boolean;
  saveName: (name: string) => void;
  completeOnboarding: (name?: string) => void;
  clearPersonalization: () => void;
}

const DEFAULT_PROFILE: Profile = { name: "", onboarded: false };
const ProfileContext = createContext<ProfileApi | null>(null);

export function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

export function isValidName(name: string) {
  const length = normalizeName(name).length;
  return length >= 2 && length <= 30;
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile, ready] = useLocalStorage<Profile>(
    "calcipro.profile",
    DEFAULT_PROFILE,
  );
  const [completedThisSession, setCompletedThisSession] = useState(false);

  const api = useMemo<ProfileApi>(
    () => ({
      profile,
      ready,
      completedThisSession,
      saveName: (name) => setProfile((current) => ({ ...current, name: normalizeName(name) })),
      completeOnboarding: (name = "") => {
        setProfile({ name: name ? normalizeName(name) : "", onboarded: true });
        setCompletedThisSession(true);
      },
      clearPersonalization: () => {
        setProfile(DEFAULT_PROFILE);
        setCompletedThisSession(false);
      },
    }),
    [profile, ready, completedThisSession, setProfile],
  );

  return <ProfileContext.Provider value={api}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileApi {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("useProfile must be used inside ProfileProvider");
  return context;
}
