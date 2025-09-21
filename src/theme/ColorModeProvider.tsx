import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";
import { StyledProvider } from "@gluestack-style/react";
import { gluestackUIConfig } from "@/gluestackComponents/gluestack-ui.config";

type Preference = "light" | "dark" | "system";
type Ctx = { preference: Preference; setPreference: (p: Preference) => void; effectiveMode: "light"|"dark" };

const STORAGE_KEY = "@dimber:colorModePreference";
const CtxColorMode = createContext<Ctx | null>(null);

export function ColorModeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme(); // 'light' | 'dark' | null
  const [preference, setPreference] = useState<Preference>("system");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(v => {
      if (v === "light" || v === "dark" || v === "system") setPreference(v);
    });
  }, []);

  const effectiveMode: "light" | "dark" =
    preference === "system" ? (system === "dark" ? "dark" : "light") : preference;

  const value = useMemo(() => ({
    preference,
    setPreference: (p: Preference) => { setPreference(p); AsyncStorage.setItem(STORAGE_KEY, p).catch(() => {}); },
    effectiveMode
  }), [preference, effectiveMode]);

  return (
    <CtxColorMode.Provider value={value}>
      <StyledProvider config={gluestackUIConfig} colorMode={effectiveMode}>
        {children}
      </StyledProvider>
    </CtxColorMode.Provider>
  );
}
export function useAppColorMode() {
  const ctx = useContext(CtxColorMode);
  if (!ctx) throw new Error("useAppColorMode must be used inside ColorModeProvider");
  return ctx;
}
