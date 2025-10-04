import { TFunction } from "i18next";
import { getGenderedName } from "@/utils/genderUtils";

type Gender = "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | "NON_BINARY";

/** Converte “Produtor de Eventos” → “produtor-de-eventos” */
export function toSlug(name: string) {
  return name
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // remove acentos
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** normaliza para as chaves do i18n */
function genderToKey(g: Gender): "male" | "female" | "neutral" {
  if (g === "TRANS_MALE") return "male";
  if (g === "TRANS_FEMALE") return "female";
  if (g === "NON_BINARY") return "neutral";
  return g === "MALE" ? "male" : "female";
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
  gender: Gender | undefined, // pode vir undefined
  t: TFunction
): string {
  const slug = toSlug(baseName);
  const gKey = gender ? genderToKey(gender) : undefined;

  // tenta forma específica por gênero (quando existir)
  if (gKey) {
    const specific = t(`subcategories.${slug}.${gKey}`, { defaultValue: "" });
    if (specific) return specific;
  }

  // tenta forma base (neutra)
  const base = t(`subcategories.${slug}.base`, { defaultValue: "" });
  if (base) return base;

  // último recurso: aplica a sua lógica PT para flexionar
  return gender ? getGenderedName(baseName, gender) : baseName;
}
