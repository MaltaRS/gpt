import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Appearance, AppearancePreferences, ColorSchemeName } from "react-native";
import { GluestackUIProvider as ThemedProvider } from "@gluestack-ui/themed";
import { OverlayProvider } from "@gluestack-ui/overlay";
import { ToastProvider } from "@gluestack-ui/toast";
import { gluestackUIConfig } from "@/gluestackComponents/gluestack-ui.config";

type Preference = "light" | "dark" | "system";
type Effective = "light" | "dark";

type Ctx = {
  preference: Preference;
  setPreference: (p: Preference) => void;
  effectiveMode: Effective;
};

const STORAGE_KEY = "@dimber:colorModePreference";
const CtxColorMode = createContext<Ctx | null>(null);

function resolveEffective(preference: Preference, system: ColorSchemeName): Effective {
  if (preference === "system") return system === "dark" ? "dark" : "light";
  return preference;
}

export function ColorModeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreference] = useState<Preference>("system");
  const [systemScheme, setSystemScheme] = useState<Effective>(
    (Appearance.getColorScheme() ?? "light") as Effective
  );

  const hydrated = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved === "light" || saved === "dark" || saved === "system") {
          setPreference(saved);
        }
      } finally {
        hydrated.current = true;
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    AsyncStorage.setItem(STORAGE_KEY, preference).catch(() => {});
  }, [preference]);

  useEffect(() => {
    const sub = Appearance.addChangeListener((prefs: AppearancePreferences) => {
      setSystemScheme((prefs.colorScheme ?? "light") as Effective);
    });
    return () => sub.remove();
  }, []);

  const effectiveMode: Effective = useMemo(
    () => resolveEffective(preference, systemScheme),
    [preference, systemScheme]
  );

  // ---------- Anti-jank: pausa animações durante o flip de tema ----------
  const [isFlipping, setIsFlipping] = useState(false);
  const lastModeRef = useRef<Effective>(effectiveMode);

  useEffect(() => {
    if (lastModeRef.current !== effectiveMode) {
      lastModeRef.current = effectiveMode;
      setIsFlipping(true);
      const id = setTimeout(() => setIsFlipping(false), 250);
      return () => clearTimeout(id);
    }
  }, [effectiveMode]);

  const themedConfig = useMemo(() => {
    if (!isFlipping) return gluestackUIConfig;
    // desabilita plugins temporariamente (sem Motion) só durante o flip
    return { ...gluestackUIConfig, plugins: [] as any[] };
  }, [isFlipping]);
  // ----------------------------------------------------------------------

  const value = useMemo<Ctx>(
    () => ({ preference, setPreference, effectiveMode }),
    [preference, effectiveMode]
  );

  return (
    <CtxColorMode.Provider value={value}>
      <ThemedProvider config={themedConfig} colorMode={effectiveMode}>
        <OverlayProvider>
          <ToastProvider>{children}</ToastProvider>
        </OverlayProvider>
      </ThemedProvider>
    </CtxColorMode.Provider>
  );
}

export function useAppColorMode(): Ctx {
  const ctx = useContext(CtxColorMode);
  if (!ctx) {
    const system = Appearance.getColorScheme() ?? "light";
    if (__DEV__) {
      console.warn("useAppColorMode usado fora de <ColorModeProvider>. Usando fallback de sistema.");
    }
    return {
      preference: "system",
      setPreference: () => {},
      effectiveMode: system === "dark" ? "dark" : "light",
    };
  }
  return ctx;
}
