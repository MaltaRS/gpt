import { TFunction } from "i18next";
import { getGenderedName } from "@/utils/genderUtils";

type Gender =
  | "MALE"
  | "FEMALE"
  | "TRANS_MALE"
  | "TRANS_FEMALE"
  | "NON_BINARY";

type GenderLoose =
  | Gender
  | "male"
  | "female"
  | "neutral"
  | "he"
  | "she"
  | "non_binary"
  | "non-binary"
  | "trans_male"
  | "trans_female"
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
function normalizeToI18nKey(
  g: GenderLoose
): "male" | "female" | "neutral" | undefined {
  if (!g) return;

  if (typeof g === "string") {
    const s = g.trim().toLowerCase();
    if (s === "male" || s === "he" || s === "trans_male") return "male";
    if (s === "female" || s === "she" || s === "trans_female") return "female";
    if (s === "neutral" || s === "non_binary" || s === "non-binary") return "neutral";
  }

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

/** Converte a chave i18n em Gender canônico quando aplicável */
function i18nKeyToCanonicalGender(
  key: "male" | "female" | "neutral" | undefined
): Gender | undefined {
  if (!key) return undefined;
  if (key === "male") return "MALE";
  if (key === "female") return "FEMALE";
  return "NON_BINARY"; // neutral
}

/**
 * Retorna o rótulo traduzido da subcategoria, respeitando gênero.
 * Ordem de fallback:
 * 1) subcategories.{slug}.male|female|neutral
 * 2) subcategories.{slug}.base
 * 3) getGenderedName(basePT, gender)   (útil quando só PT-BR tem regra)
 * 4) baseName
 */
export function getLocalizedSubcategoryLabel(
  baseName: string,     // texto base (pt-BR) ou já legível
  gender: GenderLoose,  // aceita MAIÚSCULO, minúsculo e HE/SHE
  t: TFunction
): string {
  const slug = toSlug(baseName);
  const gKey = normalizeToI18nKey(gender);

  // 1) específico por gênero (se existente no i18n)
  if (gKey) {
    const specific = t(`subcategories.${slug}.${gKey}`, { defaultValue: "" });
    if (specific) return specific;
  }

  // 2) forma base (neutra) no i18n
  const base = t(`subcategories.${slug}.base`, { defaultValue: "" });
  if (base) return base;

  // 3) fallback PT-BR de flexão somente se o gênero não for neutro
  const canonical = i18nKeyToCanonicalGender(gKey);
  if (canonical === "MALE" || canonical === "FEMALE") {
    return getGenderedName(baseName, canonical);
  }

  // 4) último recurso: devolve o texto original
  return baseName;
}
