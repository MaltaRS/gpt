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

/** Resolve o modo efetivo a partir da preferência do usuário + SO */
function resolveEffective(preference: Preference, system: ColorSchemeName): Effective {
  if (preference === "system") return system === "dark" ? "dark" : "light";
  return preference;
}

export function ColorModeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreference] = useState<Preference>("system");
  const [systemScheme, setSystemScheme] = useState<Effective>(
    (Appearance.getColorScheme() ?? "light") as Effective
  );

  // Evita sobrescrever a preferência salva antes de terminar a leitura inicial
  const hydrated = useRef(false);

  // Carrega a preferência salva 1x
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

  // Persiste somente após hidratar
  useEffect(() => {
    if (!hydrated.current) return;
    AsyncStorage.setItem(STORAGE_KEY, preference).catch(() => {});
  }, [preference]);

  // Observa mudanças do SO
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

  // Log de depuração (apenas em dev)
  useEffect(() => {
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.log(`[Theme] preference=${preference} | system=${systemScheme} | effective=${effectiveMode}`);
    }
  }, [preference, systemScheme, effectiveMode]);

  const value = useMemo<Ctx>(
    () => ({ preference, setPreference, effectiveMode }),
    [preference, effectiveMode]
  );

  return (
    <CtxColorMode.Provider value={value}>
      <ThemedProvider config={gluestackUIConfig} colorMode={effectiveMode}>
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
    // Fallback seguro para evitar "mode = undefined"
    const system = Appearance.getColorScheme() ?? "light";
    if (__DEV__) {
      // eslint-disable-next-line no-console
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
