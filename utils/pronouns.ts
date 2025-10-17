export type Gender = "MALE" | "FEMALE" | "TRANS_MALE" | "TRANS_FEMALE" | "NON_BINARY";
export type PronounsLike = string | { code?: string; label?: string } | null | undefined;

/** Extrai uma string segura dos pronomes vindos do servidor */
export function extractPronounsString(p: PronounsLike): string {
  try {
    if (p == null) return "";
    if (typeof p === "string") return p.trim();
    const code = typeof p.code === "string" ? p.code : undefined;
    const label = typeof p.label === "string" ? p.label : undefined;
    return String(code ?? label ?? "").trim();
  } catch {
    return "";
  }
}

/** HE → MALE | SHE → FEMALE (ignora outros valores) */
export function pronounsToGender(p: PronounsLike): Gender | undefined {
  const s = extractPronounsString(p).toLowerCase();
  if (s === "he") return "MALE";
  if (s === "she") return "FEMALE";
  return undefined;
}

/** Prioriza pronomes; se vazio/indefinido, usa gender */
export function getEffectiveGender(
  pronouns: PronounsLike,
  gender?: Gender | null
): Gender | undefined {
  return (pronounsToGender(pronouns) ?? (gender ?? undefined)) as Gender | undefined;
}

/** Log seguro (opcional) */
export function logGenderResolution(scope: string, payload: any) {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    // evita crash se JSON tiver valores cíclicos
    try {
      // eslint-disable-next-line no-console
      console.debug(`[${scope}] gender resolution`, payload);
    } catch {}
  }
}
