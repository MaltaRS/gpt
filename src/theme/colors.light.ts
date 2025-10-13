import { baseScale } from "./colors";

export const colorsLight = {
  // Tokens essenciais que mudam por tema
  background: baseScale.background0,           // fundo da app
  text: baseScale.text900,                     // texto padrão
  card: baseScale.backgroundSecondary,         // superfícies (cards)
  muted: baseScale.backgroundLightMuted,       // superfícies sutis
  border: baseScale.border200,
  primary: baseScale.primaryDefault,

  // Semânticas que precisam variar
  iconColor: baseScale.gray700,
  blueText: baseScale.primaryDefault,
};
