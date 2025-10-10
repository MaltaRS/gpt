import { TFunction } from "i18next";
import { getGenderedName } from "@/utils/genderUtils";

type Gender =
  | "MALE"
  | "FEMALE"
  | "TRANS_MALE"
  | "TRANS_FEMALE"
  | "NON_BINARY";

// Também aceitamos minúsculas e pronouns simples
type GenderLoose =
  | Gender
  | "male"
  | "female"
  | "neutral"
  | "he"
  | "she"
  | undefined;

/** Converte “Produtor de Eventos” → “produtor-de-eventos” */
export function toSlug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove acentos
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Normaliza qualquer entrada para a chave usada no i18n */
function normalizeToI18nKey(g: GenderLoose): "male" | "female" | "neutral" | undefined {
  if (!g) return;

  // strings em minúsculo (ou pronouns)
  if (typeof g === "string") {
    const s = g.trim().toLowerCase();
    if (s === "male" || s === "he" || s === "trans_male") return "male";
    if (s === "female" || s === "she" || s === "trans_female") return "female";
    if (s === "neutral" || s === "non_binary" || s === "non-binary") return "neutral";
  }

  // enums em MAIÚSCULO
  switch (g) {
    case "MALE":
    case "TRANS_MALE":
      return "male";
    case "FEMALE":
    case "TRANS_FEMALE":
      return "female";
    case "NON_BINARY":
      return "neutral";
  }
  return;
}

/**
 * Retorna o rótulo traduzido da subcategoria, respeitando gênero.
 * Ordem de fallback:
 * 1) subcategories.slug.male|female|neutral
 * 2) subcategories.slug.base
 * 3) getGenderedName(basePT, gender)   (útil quando só PT-BR tem regra)
 */
export function getLocalizedSubcategoryLabel(
  baseName: string,           // texto base (pt-BR) ou já legível
  gender: GenderLoose,        // agora aceita MAIÚSCULO, minúsculo e HE/SHE
  t: TFunction
): string {
  const slug = toSlug(baseName);
  const gKey = normalizeToI18nKey(gender);

  if (gKey) {
    const specific = t(`subcategories.${slug}.${gKey}`, { defaultValue: "" });

  }

  const base = t(`subcategories.${slug}.base`, { defaultValue: "" });


  const out = gender ? getGenderedName(baseName, (String(gKey).toUpperCase().includes("MALE") ? "MALE" : "FEMALE") as any) : baseName;
  return out;
}
