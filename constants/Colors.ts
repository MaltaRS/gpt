import { useMemo } from "react";
import { useToken } from "@gluestack-style/react";
import { gluestackUIConfig } from "@/gluestackComponents/gluestack-ui.config";

/**
 * ⚠️ ESTÁTICO: NÃO MUDA COM O TEMA
 * Use SOMENTE para cores de marca/fixas (ex.: logos).
 */
export const Colors = gluestackUIConfig.tokens.colors;

/**
 * Helper para usar tokens como props em componentes Gluestack:
 * <VStack bgColor={colorVar('background0')} />
 * equivale a <VStack bgColor="$background0" />
 */
export const colorVar = (
  name: keyof typeof gluestackUIConfig.tokens.colors
) => `$${name}` as const;

/**
 * Hook theme-aware: resolve hex das cores do tema atual.
 * Use em componentes React Native (View/Text/StyleSheet) que precisam de hexa.
 */
export function useThemeColors() {
  const bg0 = useToken("colors", "background0");
  const bgMuted = useToken("colors", "backgroundMuted");
  const text = useToken("colors", "text900");
  const subtext = useToken("colors", "text600");
  const border = useToken("colors", "border300");
  const card = useToken("colors", "white"); // se sua theme dark mapear 'white', ajuste aqui

  const successBg = useToken("colors", "backgroundSuccess");
  const warningBg = useToken("colors", "backgroundWarning");
  const errorBg = useToken("colors", "backgroundError");
  const infoBg = useToken("colors", "backgroundInfo");

  return useMemo(
    () => ({
      bg0,
      bgMuted,
      card,
      text,
      subtext,
      border,
      successBg,
      warningBg,
      errorBg,
      infoBg,
    }),
    [
      bg0,
      bgMuted,
      card,
      text,
      subtext,
      border,
      successBg,
      warningBg,
      errorBg,
      infoBg,
    ]
  );
}